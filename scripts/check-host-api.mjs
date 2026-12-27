#!/usr/bin/env node
import { closeSync, existsSync, fstatSync, openSync, readFileSync, readSync } from 'node:fs';
import { join, resolve } from 'node:path';

function resolveAsarPath() {
  if (process.env.DSH_ASAR_PATH) return process.env.DSH_ASAR_PATH;
  const candidates = [
    '/Applications/DeepSeek Harness.app/Contents/Resources/app.asar',
    process.env.LOCALAPPDATA
      ? join(process.env.LOCALAPPDATA, 'Programs', 'DeepSeek Harness', 'resources', 'app.asar')
      : '',
    process.env.PROGRAMFILES ? join(process.env.PROGRAMFILES, 'DeepSeek Harness', 'resources', 'app.asar') : '',
    '/opt/DeepSeek Harness/resources/app.asar',
    '/usr/lib/deepseek-harness/resources/app.asar',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return candidates[0];
}

function loadPrimaryPrimitiveIcons() {
  const sourcePath = resolve(import.meta.dirname, '..', 'src', 'ui', 'dsh-primitives.ts');
  const source = readFileSync(sourcePath, 'utf8');
  const blockMatch = /const PRIMITIVE_ICON_KEYS[\s\S]*?\n\};/.exec(source);
  if (!blockMatch) {
    throw new Error('Could not locate PRIMITIVE_ICON_KEYS in src/ui/dsh-primitives.ts');
  }
  return Array.from(blockMatch[0].matchAll(/:\s*\['([^']+)'/g), (match) => match[1]);
}

function readExact(fd, length, position) {
  const buffer = Buffer.alloc(length);
  let total = 0;
  while (total < length) {
    const read = readSync(fd, buffer, total, length - total, position + total);
    if (read <= 0) {
      throw new Error(`Truncated ASAR read at offset ${position + total} (expected ${length} bytes, got ${total})`);
    }
    total += read;
  }
  return buffer;
}

function readAsarIndex(fd) {
  const fileSize = fstatSync(fd).size;
  if (fileSize < 16) throw new Error(`Invalid ASAR file size (${fileSize} bytes)`);
  const prefix = readExact(fd, 16, 0);
  const headerSize = prefix.readUInt32LE(4);
  const jsonSize = prefix.readUInt32LE(12);
  const baseOffset = 8 + headerSize;
  if (jsonSize <= 0 || baseOffset > fileSize || 16 + jsonSize > baseOffset) {
    throw new Error(`Malformed ASAR header (headerSize=${headerSize}, jsonSize=${jsonSize}, fileSize=${fileSize})`);
  }
  const jsonBuf = readExact(fd, jsonSize, 16);
  return {
    baseOffset,
    fileSize,
    tree: JSON.parse(jsonBuf.toString('utf8')),
  };
}

function isCompiledRuntimeJs(relPath) {
  if (!relPath.startsWith('lib/')) return false;
  if (!/\.[cm]?js$/.test(relPath)) return false;
  if (/\.(?:test|spec)\.[cm]?js$/.test(relPath)) return false;
  return true;
}

function collectPackageCompiledFiles(pkgNode, relPrefix, out, fileSize, baseOffset) {
  if (!pkgNode || typeof pkgNode !== 'object' || !pkgNode.files) return;
  for (const [name, child] of Object.entries(pkgNode.files)) {
    if (name === 'node_modules' || child.link !== undefined) continue;
    const relPath = relPrefix ? `${relPrefix}/${name}` : name;
    if (child.files) {
      collectPackageCompiledFiles(child, relPath, out, fileSize, baseOffset);
      continue;
    }
    if (child.unpacked || !isCompiledRuntimeJs(relPath)) continue;
    const offset = Number(child.offset);
    const size = Number(child.size);
    if (
      !Number.isSafeInteger(offset) ||
      !Number.isSafeInteger(size) ||
      offset < 0 ||
      size < 0 ||
      baseOffset + offset + size > fileSize
    ) {
      continue;
    }
    out.push({ path: relPath, offset, size });
  }
}

function readFileText(fd, baseOffset, entry) {
  return readExact(fd, entry.size, baseOffset + entry.offset).toString('utf8');
}

function hasModuleSpecifier(text, mod) {
  return text.includes(`"${mod}"`) || text.includes(`'${mod}'`) || text.includes(`\`${mod}\``);
}

function hasExportSymbol(text, sym) {
  return new RegExp(`(?:^|[^\\w$])exports\\.${sym}\\s*=`).test(text);
}

function matchesPattern(text, pattern) {
  return pattern instanceof RegExp ? pattern.test(text) : text.includes(pattern);
}

const ASAR_PATH = resolveAsarPath();

const REQUIRED_PLATFORM_MODULES = [
  'react',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-ui-primitives',
];

const REQUIRED_PRIMITIVE_COMPONENTS = [
  'Button',
  'Checkbox',
  'Input',
  'Pill',
  'StateDot',
  'Switch',
  'Tag',
  'Modal',
  'Menu',
  'Toast',
  'Tooltip',
];

const REQUIRED_PACKAGE_SEAMS = [
  { pkg: 'dsh-client-ui-sidebar', patterns: [/['"`]sidebar\.panellist['"`]/] },
  {
    pkg: 'dsh-host-webserver',
    patterns: [/['"`]webServer['"`]/, /['"`]required['"`]/, 'this.prefixes', 'authPolicy('],
  },
  { pkg: 'dsh-api-gateway', patterns: [/\.principal\b/, /['"`]owner['"`]/] },
  { pkg: 'dsh-client-modules', patterns: ['__ModuleLoader__', 'require.async'] },
  { pkg: null, patterns: ['__ModuleLoader__.load(', 'slots.register('] },
  { pkg: 'dsh-client-locale', patterns: [/['"`]locale['"`]/, 'getSnapshot(', 'subscribe('] },
  {
    pkg: 'dsh-llm',
    patterns: [/['"`]llm['"`]/, 'listProviders(', 'listModels(', 'resolveModelInfo(', 'stream('],
  },
  { pkg: 'dsh-agent-default-model', patterns: [/['"`]agentDefaultModel['"`]/, 'currentSelection('] },
];

if (!existsSync(ASAR_PATH)) {
  console.log(`[check-host-api] Skipped: DeepSeek Harness app.asar not present on this machine (${ASAR_PATH}).`);
  process.exit(0);
}

const primaryIcons = loadPrimaryPrimitiveIcons();
const requiredPrimitives = [...REQUIRED_PRIMITIVE_COMPONENTS, ...primaryIcons];
const errors = [];

const fd = openSync(ASAR_PATH, 'r');
try {
  const { baseOffset, fileSize, tree } = readAsarIndex(fd);
  const scopeNode = tree.files?.dsh?.files?.node_modules?.files?.['@deepseek-ai']?.files;
  if (!scopeNode) {
    console.error(`[check-host-api] FAILED: missing dsh/node_modules/@deepseek-ai in ${ASAR_PATH}`);
    process.exit(1);
  }

  const missingMods = new Set(REQUIRED_PLATFORM_MODULES);
  const missingPrimitives = new Set(requiredPrimitives);
  const missingGlobalSeams = new Set(
    REQUIRED_PACKAGE_SEAMS.filter((entry) => entry.pkg === null).flatMap((entry) => entry.patterns),
  );

  for (const entry of REQUIRED_PACKAGE_SEAMS) {
    if (entry.pkg === null) continue;
    const pkgNode = scopeNode[entry.pkg];
    if (!pkgNode) {
      errors.push(`missing runtime package "@deepseek-ai/${entry.pkg}"`);
      continue;
    }
    const pkgFiles = [];
    collectPackageCompiledFiles(pkgNode, '', pkgFiles, fileSize, baseOffset);
    const pending = new Set(entry.patterns);
    for (const file of pkgFiles) {
      if (pending.size === 0) break;
      const text = readFileText(fd, baseOffset, file);
      for (const pattern of pending) {
        if (matchesPattern(text, pattern)) pending.delete(pattern);
      }
    }
    for (const pattern of pending) {
      errors.push(`missing seam "${String(pattern)}" in @deepseek-ai/${entry.pkg}/lib`);
    }
  }

  const primNode = scopeNode['dsh-client-ui-primitives'];
  if (!primNode) {
    errors.push('missing runtime package "@deepseek-ai/dsh-client-ui-primitives"');
  } else {
    const primFiles = [];
    collectPackageCompiledFiles(primNode, '', primFiles, fileSize, baseOffset);
    for (const file of primFiles) {
      if (missingPrimitives.size === 0) break;
      const text = readFileText(fd, baseOffset, file);
      for (const sym of missingPrimitives) {
        if (hasExportSymbol(text, sym)) missingPrimitives.delete(sym);
      }
    }
  }

  for (const pkgNode of Object.values(scopeNode)) {
    if (missingMods.size === 0 && missingGlobalSeams.size === 0) break;
    const pkgFiles = [];
    collectPackageCompiledFiles(pkgNode, '', pkgFiles, fileSize, baseOffset);
    for (const file of pkgFiles) {
      if (missingMods.size === 0 && missingGlobalSeams.size === 0) break;
      const text = readFileText(fd, baseOffset, file);
      for (const mod of missingMods) {
        if (hasModuleSpecifier(text, mod)) missingMods.delete(mod);
      }
      for (const seam of missingGlobalSeams) {
        if (matchesPattern(text, seam)) missingGlobalSeams.delete(seam);
      }
    }
  }

  for (const mod of missingMods) errors.push(`missing platform module "${mod}" in compiled runtime files`);
  for (const sym of missingPrimitives) errors.push(`missing dsh-client-ui-primitives export "${sym}"`);
  for (const seam of missingGlobalSeams) errors.push(`missing host/client extension seam "${String(seam)}"`);
} finally {
  closeSync(fd);
}

const seamCount = REQUIRED_PACKAGE_SEAMS.reduce((sum, entry) => sum + entry.patterns.length, 0);

if (errors.length > 0) {
  console.error(`[check-host-api] FAILED against ${ASAR_PATH}:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}

console.log(
  `[check-host-api] OK: verified ${REQUIRED_PLATFORM_MODULES.length} platform modules, ` +
    `${REQUIRED_PRIMITIVE_COMPONENTS.length} primitives, ${primaryIcons.length} primary icons, ` +
    `and ${seamCount} extension seams against ${ASAR_PATH}.`,
);
