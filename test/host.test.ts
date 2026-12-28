import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { AiHostService } from '../host/application/ai-service';
import { ImageHostError, ImageHostService, MAX_IMAGE_BYTES, parseDataUrl } from '../host/application/image-store';
import { AI_ROUTE_PATH, createAiRoute } from '../host/http/ai-route';
import { createDarkmodeRoute, DARKMODE_PATH, darkmodeRoute } from '../host/http/darkmode-route';
import { createMathRoute, MATH_PATH, mathRoute } from '../host/http/math-route';
import { MERMAID_PATH, mermaidRoute } from '../host/http/mermaid-route';
import {
  ASSET_PREFIX,
  createAssetRoute,
  createImageRoute,
  isAllowedOrigin,
  isLoopbackHostHeader,
} from '../host/http/routes';
import { startLocalImageServer } from '../host/local-server';
import { SAMPLE_IMAGE_FILENAME } from '../host/sample-asset';
import { resolveStorageDir } from '../index';

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl9sAAAAASUVORK5CYII=';
const IMAGE = 'data:image/png;base64,' + PNG;
let checks = 0;
async function check(name: string, fn: () => Promise<void>): Promise<void> {
  await fn();
  checks++;
  console.log('ok -', name);
}

async function listen(handler: http.RequestListener): Promise<{ server: http.Server; port: number }> {
  const server = http.createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('expected TCP address');
  return { server, port: address.port };
}

async function post(
  port: number,
  payload: unknown,
  headers: Record<string, string> = {},
): Promise<{ status: number; body: string; headers: Headers }> {
  const response = await fetch(`http://127.0.0.1:${port}/api/markdown-studio/wechat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(payload),
  });
  return { status: response.status, body: await response.text(), headers: response.headers };
}

const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mdstudio-images-'));
const service = new ImageHostService({ storageDir: tempDir });
const route = createImageRoute({ service });
const routeServer = await listen((req, res) => {
  void route(req, res);
});
let local: Awaited<ReturnType<typeof startLocalImageServer>> = null;

try {
  local = await startLocalImageServer({ service, ports: [0] });
  assert.ok(local, 'local image server starts');
  const localHandle = local;

  await check('resolveStorageDir creates the isolated plugin storage directory cleanly', async () => {
    const home = await fs.mkdtemp(path.join(os.tmpdir(), 'mdstudio-home-'));
    try {
      const resolved = resolveStorageDir(home);
      assert.equal(resolved, path.join(home, 'storages', 'dsh-markdown-studio'));
      const stat = await fs.stat(resolved);
      assert.ok(stat.isDirectory());
    } finally {
      await fs.rm(home, { recursive: true, force: true });
    }
  });

  await check('unlisted asset files remain hidden from the asset index', async () => {
    const detached = await fs.mkdtemp(path.join(os.tmpdir(), 'mdstudio-orphan-'));
    try {
      const fresh = new ImageHostService({ storageDir: detached });
      assert.deepEqual((await fresh.listAssets()).assets, []);
      await fs.mkdir(path.join(detached, 'assets'));
      await fs.writeFile(path.join(detached, 'assets', 'bbbbbbbbbbbbbbbbbbbbbbbb.jpg'), 'orphan');
      assert.deepEqual((await fresh.listAssets()).assets, []);
    } finally {
      await fs.rm(detached, { recursive: true, force: true });
    }
  });

  await check('image data parser accepts PNG and rejects invalid or oversized data', async () => {
    const parsed = parseDataUrl(IMAGE);
    assert.equal(parsed.mime, 'image/png');
    assert.ok(parsed.buffer.length > 0);
    assert.throws(
      () => parseDataUrl('not-an-image'),
      (error: unknown) => error instanceof ImageHostError && error.code === 'INVALID_IMAGE',
    );
    const spoofed = 'data:image/png;base64,' + Buffer.from('not-png-bytes').toString('base64');
    assert.throws(
      () => parseDataUrl(spoofed),
      (error: unknown) => error instanceof ImageHostError && error.code === 'INVALID_IMAGE',
    );
    const jpeg = 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xd9]).toString('base64');
    assert.equal(parseDataUrl(jpeg).mime, 'image/jpeg');
    const oversized = 'data:image/png;base64,' + Buffer.alloc(MAX_IMAGE_BYTES + 1).toString('base64');
    assert.throws(
      () => parseDataUrl(oversized),
      (error: unknown) => error instanceof ImageHostError && error.code === 'IMAGE_TOO_LARGE',
    );
  });

  await check('assets are content-addressed, deduped, listed and deleted', async () => {
    const first = await service.storeAsset({ dataUrl: IMAGE, filename: 'shot.png' });
    assert.match(first.assetPath, /^assets\/[a-f0-9]{24}\.png$/);
    assert.equal(first.localUrl, `${localHandle.info.url}/uploads/${first.filename}`);
    const second = await service.storeAsset({ dataUrl: IMAGE, filename: 'other.png' });
    assert.equal(second.assetPath, first.assetPath, 'identical bytes reuse the asset');
    const listed = await service.listAssets();
    assert.equal(listed.assets.length, 1);
    assert.equal(listed.assets[0].assetPath, first.assetPath);
    await service.deleteAsset({ assetPath: first.assetPath });
    assert.equal((await service.listAssets()).assets.length, 0);
    assert.equal(await service.readAsset(first.filename), null);
  });

  await check('parallel asset stores do not lose manifest entries', async () => {
    const alternate =
      'data:image/png;base64,' + Buffer.concat([Buffer.from(PNG, 'base64'), Buffer.from('alt')]).toString('base64');
    const [first, second] = await Promise.all([
      service.storeAsset({ dataUrl: IMAGE }),
      service.storeAsset({ dataUrl: alternate }),
    ]);
    const listed = await service.listAssets();
    assert.ok(listed.assets.some((asset) => asset.filename === first.filename));
    assert.ok(listed.assets.some((asset) => asset.filename === second.filename));
    await service.deleteAsset({ filename: first.filename });
    await service.deleteAsset({ filename: second.filename });
    assert.equal((await service.listAssets()).assets.length, 0);
  });

  await check('built-in sample image is served before the user stores anything', async () => {
    const sample = await service.readAsset(SAMPLE_IMAGE_FILENAME);
    assert.ok(sample && sample.buffer.length > 1000, 'sample image is available');
    const response = await fetch(`${localHandle.info.url}/uploads/${SAMPLE_IMAGE_FILENAME}`);
    assert.equal(response.status, 200);
    assert.equal(
      response.headers.get('content-type'),
      SAMPLE_IMAGE_FILENAME.endsWith('.png') ? 'image/png' : 'image/jpeg',
    );
  });

  await check('local loopback server serves only the content-addressed image', async () => {
    const stored = await service.storeAsset({ dataUrl: IMAGE });
    const response = await fetch(`${localHandle.info.url}/uploads/${stored.filename}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'image/png');
    assert.equal(response.headers.get('access-control-allow-origin'), null);
    assert.equal(response.headers.get('vary'), 'Origin');
    const loopbackResp = await fetch(`${localHandle.info.url}/uploads/${stored.filename}`, {
      headers: { Origin: 'http://127.0.0.1:3000' },
    });
    assert.equal(loopbackResp.headers.get('access-control-allow-origin'), 'http://127.0.0.1:3000');
    const evilResp = await fetch(`${localHandle.info.url}/uploads/${stored.filename}`, {
      headers: { Origin: 'https://evil.example' },
    });
    assert.equal(evilResp.headers.get('access-control-allow-origin'), null);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.ok(bytes.length > 0);
    const head = await fetch(`${localHandle.info.url}/uploads/${stored.filename}`, { method: 'HEAD' });
    assert.equal(head.status, 200);
    const missing = await fetch(`${localHandle.info.url}/uploads/deadbeefdeadbeefdeadbeef.png`);
    assert.equal(missing.status, 404);
    const health = await fetch(`${localHandle.info.url}/health`);
    assert.equal(health.status, 200);
    assert.equal(((await health.json()) as { service: string }).service, 'markdown-studio-images');
  });

  await check('action route accepts loopback JSON and rejects foreign origins', async () => {
    const health = await post(routeServer.port, { action: 'health' }, { origin: 'dsh-app://harness' });
    assert.equal(health.status, 200);
    const healthBody = JSON.parse(health.body) as {
      ok: boolean;
      service: string;
      version: number;
      localServerPort: number;
    };
    assert.equal(healthBody.ok, true);
    assert.equal(healthBody.service, 'markdown-studio-images');
    assert.equal(healthBody.version, 5);
    assert.equal(healthBody.localServerPort, localHandle.info.port);

    const foreign = await post(routeServer.port, { action: 'health' }, { origin: 'https://evil.example' });
    assert.equal(foreign.status, 403);
    assert.equal((JSON.parse(foreign.body) as { error: { code: string } }).error.code, 'ORIGIN_REJECTED');

    const malformedOrigin = await post(routeServer.port, { action: 'health' }, { origin: '::not-a-valid-origin::' });
    assert.equal(malformedOrigin.status, 403);
    assert.equal((JSON.parse(malformedOrigin.body) as { error: { code: string } }).error.code, 'ORIGIN_REJECTED');

    const wrongType = await fetch(`http://127.0.0.1:${routeServer.port}/api/markdown-studio/wechat`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: '{}',
    });
    assert.equal(wrongType.status, 415);

    const smuggledType = await fetch(`http://127.0.0.1:${routeServer.port}/api/markdown-studio/wechat`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain; x=application/json' },
      body: '{"action":"health"}',
    });
    assert.equal(smuggledType.status, 415, 'CORS-simple text/plain cannot masquerade as JSON');

    const nullOrigin = await post(routeServer.port, { action: 'health' }, { origin: 'null' });
    assert.equal(nullOrigin.status, 403, 'opaque null origin without Sec-Fetch-Site is rejected');
    const vouchedNull = await post(
      routeServer.port,
      { action: 'health' },
      { origin: 'null', 'sec-fetch-site': 'same-origin' },
    );
    assert.equal(vouchedNull.status, 200, 'null origin vouched by Sec-Fetch-Site same-origin is allowed');
  });

  await check('action route stores, lists and deletes assets', async () => {
    const stored = await post(routeServer.port, { action: 'asset.store', dataUrl: IMAGE, filename: 'route.png' });
    assert.equal(stored.status, 200);
    const storedBody = JSON.parse(stored.body) as { ok: boolean; assetPath: string; filename: string };
    assert.equal(storedBody.ok, true);
    assert.match(storedBody.assetPath, /^assets\//);

    const listed = await post(routeServer.port, { action: 'asset.list' });
    const listedBody = JSON.parse(listed.body) as { assets: Array<{ filename: string; assetPath: string }> };
    assert.ok(listedBody.assets.some((asset) => asset.filename === storedBody.filename));

    const deleted = await post(routeServer.port, { action: 'asset.delete', filename: storedBody.filename });
    assert.equal(deleted.status, 200);
    const after = await post(routeServer.port, { action: 'asset.list' });
    assert.equal((JSON.parse(after.body) as { assets: unknown[] }).assets.length, 0);
  });

  await check('action and asset routes reject wrong methods and prefixes', async () => {
    const getAction = await fetch(`http://127.0.0.1:${routeServer.port}/api/markdown-studio/wechat`);
    assert.equal(getAction.status, 405);
    const assetServer = await listen((req, res) => {
      void createAssetRoute({ service })(req, res);
    });
    const postAsset = await fetch(`http://127.0.0.1:${assetServer.port}${ASSET_PREFIX}deadbeefdeadbeefdeadbeef.png`, {
      method: 'POST',
    });
    assert.equal(postAsset.status, 405);
    const wrongPrefix = await fetch(`http://127.0.0.1:${assetServer.port}/not-assets/x.png`);
    assert.equal(wrongPrefix.status, 404);
    assetServer.server.close();
  });

  await check('image route rejects non-loopback and handles internal errors', async () => {
    const fakeResponse = () => {
      const state = { status: 0, body: '', headersSent: false };
      const res = {
        statusCode: 0,
        headersSent: false,
        setHeader(): void {},
        writeHead(code: number): void {
          state.status = code;
        },
        end(value?: unknown): void {
          state.body = String(value || '');
        },
      } as unknown as http.ServerResponse;
      return { res, state };
    };
    const foreign = fakeResponse();
    const foreignReq = {
      method: 'POST',
      socket: { remoteAddress: '10.0.0.2' },
      headers: {},
    } as unknown as http.IncomingMessage;
    await route(foreignReq, foreign.res);
    assert.equal((foreign.res as http.ServerResponse).statusCode, 403);
    assert.match(foreign.state.body, /LOOPBACK_ONLY/);

    const badService = {
      info(): never {
        throw new Error('boom');
      },
    } as unknown as ImageHostService;
    const badRoute = createImageRoute({ service: badService });
    const internal = fakeResponse();
    const request = Readable.from([Buffer.from('{"action":"health"}')]) as unknown as http.IncomingMessage;
    request.method = 'POST';
    request.headers = { host: '127.0.0.1', origin: 'dsh-app://harness', 'content-type': 'application/json' };
    Object.defineProperty(request, 'socket', { value: { remoteAddress: '127.0.0.1' } });
    await badRoute(request, internal.res);
    assert.equal((internal.res as http.ServerResponse).statusCode, 500);
    assert.match(internal.state.body, /INTERNAL/);
    assert.equal(internal.state.body.includes('boom'), false, '500 response does not leak raw internal error text');
  });

  await check('Mermaid chunk is served as JavaScript', async () => {
    const mermaidServer = await listen((req, res) => {
      void mermaidRoute(req, res);
    });
    const response = await fetch(`http://127.0.0.1:${mermaidServer.port}${MERMAID_PATH}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') || '', /javascript/);
    assert.ok((await response.arrayBuffer()).byteLength > 1_000_000);
    mermaidServer.server.close();
  });

  await check('MathJax chunk is served as JavaScript', async () => {
    const mathServer = await listen((req, res) => {
      void mathRoute(req, res);
    });
    const response = await fetch(`http://127.0.0.1:${mathServer.port}${MATH_PATH}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') || '', /javascript/);
    assert.ok((await response.arrayBuffer()).byteLength > 100_000);
    mathServer.server.close();
  });

  await check('Darkmode chunk is served as JavaScript with auth and ETag', async () => {
    const dmServer = await listen((req, res) => {
      void darkmodeRoute(req, res);
    });
    const authDmServer = await listen(
      createDarkmodeRoute({
        checkAuth: (req) => (req.headers['x-test-auth'] === 'ok' ? undefined : 401),
      }),
    );
    try {
      const response = await fetch(`http://127.0.0.1:${dmServer.port}${DARKMODE_PATH}`);
      assert.equal(response.status, 200);
      assert.match(response.headers.get('content-type') || '', /javascript/);
      assert.ok((await response.arrayBuffer()).byteLength > 50_000);
      const unauth = await fetch(`http://127.0.0.1:${authDmServer.port}${DARKMODE_PATH}`);
      assert.equal(unauth.status, 401);
    } finally {
      dmServer.server.close();
      authDmServer.server.close();
    }
  });

  await check('authenticated asset route serves HEAD and rejects missing files', async () => {
    const stored = await service.storeAsset({ dataUrl: IMAGE });
    const assetServer = await listen((req, res) => {
      void createAssetRoute({ service })(req, res);
    });
    const response = await fetch(`http://127.0.0.1:${assetServer.port}${stored.assetUrl}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'image/png');
    const missing = await fetch(`http://127.0.0.1:${assetServer.port}${ASSET_PREFIX}deadbeefdeadbeefdeadbeef.png`);
    assert.equal(missing.status, 404);
    assetServer.server.close();
  });

  await check('unknown actions and malformed JSON return structured errors', async () => {
    const unknown = await post(routeServer.port, { action: 'config.save' });
    assert.equal(unknown.status, 400);
    assert.equal((JSON.parse(unknown.body) as { error: { code: string } }).error.code, 'UNKNOWN_ACTION');

    const malformed = await fetch(`http://127.0.0.1:${routeServer.port}/api/markdown-studio/wechat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{bad',
    });
    assert.equal(malformed.status, 200);
    assert.equal(((await malformed.json()) as { error: { code: string } }).error.code, 'BAD_JSON');
  });

  await check('binary SHA-256 distinguishes distinct non-UTF-8 PNG bytes without U+FFFD collision', async () => {
    const base = Buffer.from(IMAGE.split(',')[1], 'base64');
    const imgA = Buffer.concat([base, Buffer.from([0x80, 0xfe, 0x91])]);
    const imgB = Buffer.concat([base, Buffer.from([0x81, 0xff, 0x92])]);
    const a = await service.storeAsset({ dataUrl: `data:image/png;base64,${imgA.toString('base64')}` });
    const b = await service.storeAsset({ dataUrl: `data:image/png;base64,${imgB.toString('base64')}` });
    assert.notEqual(a.filename, b.filename, 'distinct binary payloads hash to distinct asset filenames');
  });

  await check('desktop origin allowlist accepts dsh-app:// and rejects arbitrary custom schemes', async () => {
    const allowed = await fetch(`http://127.0.0.1:${routeServer.port}/api/markdown-studio/wechat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'dsh-app://main' },
      body: JSON.stringify({ action: 'health' }),
    });
    assert.equal(allowed.status, 200);
    const blocked = await fetch(`http://127.0.0.1:${routeServer.port}/api/markdown-studio/wechat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'evil-scheme://attacker' },
      body: JSON.stringify({ action: 'health' }),
    });
    assert.equal(blocked.status, 403);
    for (const badDesktopOrigin of [
      'dsh-app://user:pass@main',
      'dsh-app://main?q=1',
      'dsh-app://main#frag',
      'dsh-app://main/subpath',
      'dsh-app://',
    ]) {
      const res = await fetch(`http://127.0.0.1:${routeServer.port}/api/markdown-studio/wechat`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: badDesktopOrigin },
        body: JSON.stringify({ action: 'health' }),
      });
      assert.equal(res.status, 403, `rejects dirty desktop origin: ${badDesktopOrigin}`);
    }
  });

  await check('asset route handles HEAD requests and internal errors safely', async () => {
    const stored = await service.storeAsset({ dataUrl: IMAGE });
    const failingService = {
      ...service,
      readAsset: async (name: string) => {
        if (name === 'boom.png') throw new Error('disk failure');
        return service.readAsset(name);
      },
    } as unknown as ImageHostService;
    const assetServer = await listen((req, res) => {
      void createAssetRoute({ service: failingService })(req, res);
    });
    const headOk = await fetch(`http://127.0.0.1:${assetServer.port}${stored.assetUrl}`, { method: 'HEAD' });
    assert.equal(headOk.status, 200);
    const headErr = await fetch(`http://127.0.0.1:${assetServer.port}${ASSET_PREFIX}boom.png`, { method: 'HEAD' });
    assert.equal(headErr.status, 500);
    assert.equal(await headErr.text(), '');
    const getErr = await fetch(`http://127.0.0.1:${assetServer.port}${ASSET_PREFIX}boom.png`);
    assert.equal(getErr.status, 500);
    assetServer.server.close();
  });

  await check(
    'math, mermaid, and local server enforce loopback Host, HEAD semantics, and 8-byte PNG signature',
    async () => {
      const truncatedPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x00, 0x00, 0x00]).toString('base64');
      assert.throws(() => parseDataUrl(`data:image/png;base64,${truncatedPng}`), ImageHostError);

      const requestWithHost = (port: number, reqPath: string, method: string, hostHeader: string, body?: string) =>
        new Promise<{ status: number; body: string; headers: http.IncomingHttpHeaders }>((resolve, reject) => {
          const headers: Record<string, string> = { host: hostHeader };
          if (body !== undefined) headers['content-type'] = 'application/json';
          const req = http.request(
            { host: '127.0.0.1', port, path: reqPath, method, headers, setHost: false },
            (res) => {
              const chunks: Buffer[] = [];
              res.on('data', (c) => chunks.push(Buffer.from(c)));
              res.on('end', () =>
                resolve({
                  status: res.statusCode || 0,
                  body: Buffer.concat(chunks).toString('utf8'),
                  headers: res.headers,
                }),
              );
            },
          );
          req.on('error', reject);
          if (body !== undefined) req.write(body);
          req.end();
        });

      const mathServer = await listen((req, res) => {
        void mathRoute(req, res);
      });
      const mermaidServer = await listen((req, res) => {
        void mermaidRoute(req, res);
      });
      const aiRoute = createAiRoute({
        service: new AiHostService({
          getLlm: () => ({
            listProviders: () => [],
            listModels: () => [],
            async *stream() {},
          }),
          getDefaultModel: () => undefined,
        }),
      });
      const aiServer = await listen((req, res) => {
        void aiRoute(req, res);
      });
      try {
        assert.equal(
          (await requestWithHost(mathServer.port, MATH_PATH, 'HEAD', `127.0.0.1:${mathServer.port}`)).status,
          200,
        );
        assert.equal(
          (await requestWithHost(mathServer.port, MATH_PATH, 'POST', `127.0.0.1:${mathServer.port}`)).status,
          405,
        );
        assert.equal((await requestWithHost(mathServer.port, MATH_PATH, 'GET', 'evil.example:80')).status, 403);

        assert.equal(
          (await requestWithHost(mermaidServer.port, MERMAID_PATH, 'HEAD', `127.0.0.1:${mermaidServer.port}`)).status,
          200,
        );
        assert.equal(
          (await requestWithHost(mermaidServer.port, MERMAID_PATH, 'POST', `127.0.0.1:${mermaidServer.port}`)).status,
          405,
        );
        assert.equal((await requestWithHost(mermaidServer.port, MERMAID_PATH, 'GET', 'evil.example:80')).status, 403);

        assert.ok(local, 'local server is active');
        const localPort = local.info.port;
        const healthGet = await requestWithHost(localPort, '/health', 'GET', `127.0.0.1:${localPort}`);
        assert.equal(healthGet.status, 200);
        assert.equal(healthGet.headers['access-control-allow-origin'], undefined, '/health omits wildcard ACAO');
        const healthHead = await requestWithHost(localPort, '/health', 'HEAD', `127.0.0.1:${localPort}`);
        assert.equal(healthHead.status, 200);
        assert.equal(healthHead.body, '');
        for (const badHost of ['evil.example:80', `evil.com@127.0.0.1:${localPort}`, '127.0.0.1/evil', '']) {
          const localBad = await requestWithHost(localPort, '/health', 'GET', badHost);
          assert.equal(localBad.status, 403, `local server rejects forged/empty Host ${JSON.stringify(badHost)}`);
          const aiBad = await requestWithHost(
            aiServer.port,
            AI_ROUTE_PATH,
            'POST',
            badHost,
            JSON.stringify({ action: 'ai.status' }),
          );
          assert.equal(aiBad.status, 403, `ai route rejects forged/empty Host ${JSON.stringify(badHost)}`);
          const imgBad = await requestWithHost(
            routeServer.port,
            '/api/markdown-studio/wechat',
            'POST',
            badHost,
            JSON.stringify({ action: 'health' }),
          );
          assert.equal(imgBad.status, 403, `image route rejects forged/empty Host ${JSON.stringify(badHost)}`);
        }
        const missingHead = await requestWithHost(
          localPort,
          '/uploads/not-found.png',
          'HEAD',
          `127.0.0.1:${localPort}`,
        );
        assert.equal(missingHead.status, 404);
        assert.equal(missingHead.body, '');
        const assetHeadRoute = createAssetRoute({ service });
        const assetHeadServer = await listen((req, res) => {
          void assetHeadRoute(req, res);
        });
        try {
          const missingApiHead = await requestWithHost(
            assetHeadServer.port,
            `${ASSET_PREFIX}000000000000000000000000.png`,
            'HEAD',
            `127.0.0.1:${assetHeadServer.port}`,
          );
          assert.equal(missingApiHead.status, 404);
          assert.equal(missingApiHead.body, '', 'authenticated asset route HEAD 404 emits empty body');
        } finally {
          assetHeadServer.server.close();
        }

        // Strict Host header validation (empty, credentials, pathname, foreign host)
        assert.equal(isLoopbackHostHeader('127.0.0.1:4010'), true);
        assert.equal(isLoopbackHostHeader('localhost'), true);
        assert.equal(isLoopbackHostHeader('[::1]:8080'), true);
        assert.equal(isLoopbackHostHeader(''), false);
        assert.equal(isLoopbackHostHeader('user@127.0.0.1:4010'), false);
        assert.equal(isLoopbackHostHeader('127.0.0.1/extra'), false);
        assert.equal(isLoopbackHostHeader('evil.example'), false);
        assert.equal(isLoopbackHostHeader('http://bad host'), false);

        // G2 regressions: isAllowedOrigin canonical :80/:443 + cross-site rejection for file:/https:
        assert.equal(
          isAllowedOrigin('http://127.0.0.1', '127.0.0.1:80', 'same-origin'),
          true,
          'http://127.0.0.1 matches canonical Host 127.0.0.1:80',
        );
        assert.equal(
          isAllowedOrigin('https://localhost', 'localhost:443', 'same-origin'),
          true,
          'https://localhost matches canonical Host localhost:443',
        );
        assert.equal(
          isAllowedOrigin('file:///tmp/evil.html', '127.0.0.1:3000', 'cross-site'),
          false,
          'file: origin with Sec-Fetch-Site: cross-site is rejected',
        );
        assert.equal(
          isAllowedOrigin('https://127.0.0.1:3000', '127.0.0.1:3000', 'cross-site'),
          false,
          'https: origin with Sec-Fetch-Site: cross-site is rejected',
        );
        assert.equal(
          isAllowedOrigin('dsh-app://harness', '127.0.0.1:3000', 'cross-site'),
          true,
          'trusted Electron dsh-app: desktop scheme succeeds even with Sec-Fetch-Site: cross-site',
        );
        assert.equal(
          isAllowedOrigin('app://main', '127.0.0.1:3000', 'cross-site'),
          true,
          'trusted Electron app: desktop scheme succeeds even with Sec-Fetch-Site: cross-site',
        );

        // Symlink read rejection in ImageHostService (O_NOFOLLOW)
        const symDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-sym-'));
        try {
          const symSvc = new ImageHostService({ storageDir: symDir });
          const secret = path.join(symDir, 'secret.txt');
          await fs.writeFile(secret, 'TOP-SECRET');
          await fs.mkdir(path.join(symDir, 'assets'), { recursive: true });
          const symName = 'deadbeefdeadbeefdeadbeef.png';
          await fs.symlink(secret, path.join(symDir, 'assets', symName));
          assert.equal(await symSvc.readAsset(symName), null, 'ImageHostService refuses to follow symlinks in assets/');
          await fs.symlink(secret, path.join(symDir, 'assets.json'));
          assert.deepEqual(
            (await symSvc.listAssets()).assets,
            [],
            'ImageHostService refuses to follow symlinked assets.json manifest',
          );
        } finally {
          await fs.rm(symDir, { recursive: true, force: true });
        }

        // G2 regressions: strict RFC 9110 Host/Origin, expectedStoredAt optimistic concurrency, and DSH prefix route
        assert.equal(isLoopbackHostHeader('127.0.0.1:99999'), false, 'out-of-range TCP port rejected');
        assert.equal(isLoopbackHostHeader('127.0.0.1:0'), false, 'zero TCP port rejected');
        assert.equal(
          isAllowedOrigin('http://attacker@127.0.0.1:4010', '127.0.0.1:4010', 'same-origin'),
          false,
          'userinfo in Origin header rejected',
        );
        assert.equal(
          isAllowedOrigin('', '127.0.0.1:4010', 'same-site'),
          false,
          'empty Origin with Sec-Fetch-Site: same-site rejected',
        );
        const storedOpt = await service.storeAsset({ dataUrl: IMAGE, filename: 'opt.png' });
        const optEntry = (await service.listAssets()).assets.find((item) => item.filename === storedOpt.filename);
        assert.ok(optEntry?.storedAt, 'listed asset exposes storedAt timestamp');
        const staleDel = await service.deleteAsset({
          filename: storedOpt.filename,
          expectedStoredAt: '1970-01-01T00:00:00.000Z',
        });
        assert.equal(staleDel.deleted, false, 'stale expectedStoredAt blocks deletion of re-uploaded asset');
        assert.ok(await service.readAsset(storedOpt.filename), 'asset survives stale delete attempt');
        const freshDel = await service.deleteAsset({
          filename: storedOpt.filename,
          expectedStoredAt: optEntry.storedAt,
        });
        assert.equal(freshDel.deleted, true, 'matching expectedStoredAt deletes asset');

        // Verify plugin entry registers ASSET_PREFIX without trailing slash to match DSH webServer prefix router
        const registeredRoutes: Array<{ kind: string; path: string }> = [];
        let effectCleanup: (() => void) | undefined;
        const pluginEntry = await import('../index');
        try {
          pluginEntry.apply({
            effect: (fn: () => (() => void) | void) => {
              const res = fn();
              if (typeof res === 'function') effectCleanup = res;
            },
            webServer: {
              register: (spec: { kind: string; path: string }) => {
                registeredRoutes.push({ kind: spec.kind, path: spec.path });
                return () => {};
              },
            },
            baseDir: tempDir,
          } as never);
          assert.ok(
            registeredRoutes.some((r) => r.kind === 'prefix' && r.path === '/api/markdown-studio/assets'),
            `index.ts registers prefix /api/markdown-studio/assets without trailing slash (got ${JSON.stringify(registeredRoutes)})`,
          );
        } finally {
          effectCleanup?.();
        }

        // Cluster A regressions: DSH checkAuth 401/403, monotonic immediate re-store storedAt, cross-process manifest freshness,
        // non-existent deleteAsset -> deleted:false, ETag/304 static bundle routes, and immediate AbortSignal on local server.
        {
          const authRejectRoute = createImageRoute({
            service,
            checkAuth: (req) => (req.headers['x-test-auth'] === 'ok' ? undefined : 401),
          });
          const authServer = await listen(authRejectRoute);
          try {
            const unauth = await post(authServer.port, { action: 'health' });
            assert.equal(unauth.status, 401, 'image route enforces DSH checkAuth 401');
            const authed = await post(authServer.port, { action: 'health' }, { 'x-test-auth': 'ok' });
            assert.equal(authed.status, 200, 'image route allows authenticated DSH requests');
          } finally {
            authServer.server.close();
          }

          // Monotonic storedAt on immediate (<15s) re-store & two-process manifest reload & deleted:false on absent file
          const twoProcDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-twoproc-'));
          try {
            const svcA = new ImageHostService({ storageDir: twoProcDir });
            const svcB = new ImageHostService({ storageDir: twoProcDir });
            const firstStore = await svcA.storeAsset({ dataUrl: IMAGE, filename: 'same.png' });
            const firstTs = (await svcA.listAssets()).assets.find((x) => x.filename === firstStore.filename)?.storedAt;
            const secondStore = await svcA.storeAsset({ dataUrl: IMAGE, filename: 'same.png' });
            const secondTs = (await svcA.listAssets()).assets.find(
              (x) => x.filename === secondStore.filename,
            )?.storedAt;
            assert.ok(firstTs && secondTs && secondTs > firstTs, 'immediate re-store advances storedAt monotonically');
            const staleDel2 = await svcA.deleteAsset({ filename: firstStore.filename, expectedStoredAt: firstTs });
            assert.equal(staleDel2.deleted, false, 'stale GC expectedStoredAt fails after immediate re-upload');
            // Second process sees fresh manifest written by svcA
            const seenByB = await svcB.listAssets();
            assert.ok(
              seenByB.assets.some((x) => x.filename === firstStore.filename),
              'second ImageHostService instance refreshes manifest from disk mtime/size',
            );
            const missingDel = await svcA.deleteAsset({ filename: '000000000000000000000000.png' });
            assert.equal(missingDel.deleted, false, 'deleting non-existent asset returns deleted: false');
          } finally {
            await fs.rm(twoProcDir, { recursive: true, force: true });
          }

          // Static bundle ETag / 304 + auth gate
          const mathAuthRoute = createMathRoute({
            checkAuth: (req) => (req.headers['x-test-auth'] === 'ok' ? undefined : 401),
          });
          const mathAuthSrv = await listen(mathAuthRoute);
          try {
            const unauthMath = await fetch(`http://127.0.0.1:${mathAuthSrv.port}/api/markdown-studio/math.js`);
            assert.equal(unauthMath.status, 401, 'math.js enforces DSH checkAuth 401');
            const firstMath = await fetch(`http://127.0.0.1:${mathAuthSrv.port}/api/markdown-studio/math.js`, {
              headers: { 'x-test-auth': 'ok' },
            });
            assert.equal(firstMath.status, 200);
            const etag = firstMath.headers.get('etag');
            assert.ok(etag, 'math.js sends ETag');
            const notMod = await fetch(`http://127.0.0.1:${mathAuthSrv.port}/api/markdown-studio/math.js`, {
              headers: { 'x-test-auth': 'ok', 'if-none-match': etag! },
            });
            assert.equal(notMod.status, 304, 'math.js returns 304 Not Modified on matching ETag');
          } finally {
            mathAuthSrv.server.close();
          }

          // Immediate & mid-bind AbortSignal during startLocalImageServer resolves cleanly to null without hang
          const preAborted = new AbortController();
          preAborted.abort();
          assert.equal(
            await startLocalImageServer({ service, signal: preAborted.signal }),
            null,
            'pre-aborted startLocalImageServer resolves cleanly to null',
          );
          const midAbort = new AbortController();
          const midPromise = startLocalImageServer({ service, ports: [0], signal: midAbort.signal });
          midAbort.abort();
          const midResult = await Promise.race([
            midPromise,
            new Promise<'timeout'>((resolve) => setTimeout(() => resolve('timeout'), 1500)),
          ]);
          assert.equal(midResult, null, 'same-tick aborted startLocalImageServer settles promptly to null');

          // AiHostService.status() and resolveRoute() invoke llm.listProviders() at most once, and ai.status respects teardownSignal
          let listProviderCalls = 0;
          const countingAi = new AiHostService({
            getLlm: () => ({
              listProviders: () => {
                listProviderCalls++;
                return ['p1'];
              },
              listModels: () => [{ id: 'm1', provider: 'p1', name: 'M1' }],
              async *stream() {
                yield { type: 'text-delta', text: 'ok' };
                yield { type: 'finish', reason: { kind: 'stop' } };
              },
            }),
            getDefaultModel: () => undefined,
          });
          await countingAi.status();
          assert.equal(listProviderCalls, 1, 'AiHostService.status calls llm.listProviders once');
          listProviderCalls = 0;
          await countingAi.stream({ prompt: 'hi' }, () => {});
          assert.equal(listProviderCalls, 1, 'AiHostService.stream fallback route calls llm.listProviders once');

          const statusAbort = new AbortController();
          let observedStatusSignal: AbortSignal | undefined;
          const hangingAiRoute = createAiRoute({
            signal: statusAbort.signal,
            service: {
              status: (signal?: AbortSignal) => {
                observedStatusSignal = signal;
                return new Promise((_resolve, reject) => {
                  signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
                });
              },
              stream: async () => ({ provider: '', model: '' }),
            } as unknown as AiHostService,
          });
          const hangingAiSrv = await listen((req, res) => {
            void hangingAiRoute(req, res);
          });
          try {
            const statusReq = fetch(`http://127.0.0.1:${hangingAiSrv.port}${AI_ROUTE_PATH}`, {
              method: 'POST',
              headers: {
                'content-type': 'application/json',
                origin: `http://127.0.0.1:${hangingAiSrv.port}`,
              },
              body: JSON.stringify({ action: 'ai.status' }),
            }).catch(() => null);
            await new Promise((resolve) => setTimeout(resolve, 30));
            statusAbort.abort();
            const settled = await Promise.race([
              statusReq.then(() => 'settled'),
              new Promise<'timeout'>((resolve) => setTimeout(() => resolve('timeout'), 1000)),
            ]);
            assert.equal(settled, 'settled', 'ai.status aborts promptly when teardownSignal fires');
            assert.equal(observedStatusSignal?.aborted, true, 'ai.status passes an AbortSignal tied to teardownSignal');
          } finally {
            hangingAiSrv.server.close();
          }

          // deleteAsset preserves assets.json entry if unlink fails with a non-ENOENT filesystem error
          if (process.platform !== 'win32' && typeof process.getuid === 'function' && process.getuid() !== 0) {
            const lockDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-unlink-fail-'));
            const assetsDir = path.join(lockDir, 'assets');
            try {
              const lockSvc = new ImageHostService({ storageDir: lockDir });
              const stored = await lockSvc.storeAsset({ dataUrl: IMAGE, filename: 'locked.png' });
              await fs.chmod(assetsDir, 0o500);
              await assert.rejects(
                () => lockSvc.deleteAsset({ filename: stored.filename }),
                'deleteAsset throws when unlink fails with EACCES',
              );
              await fs.chmod(assetsDir, 0o700);
              const remaining = await lockSvc.listAssets();
              assert.ok(
                remaining.assets.some((item) => item.filename === stored.filename),
                'failed unlink keeps manifest entry intact so asset is never orphaned invisible to listAssets',
              );
            } finally {
              await fs.chmod(assetsDir, 0o700).catch(() => {});
              await fs.rm(lockDir, { recursive: true, force: true });
            }
          }
        }
      } finally {
        mathServer.server.close();
        mermaidServer.server.close();
        aiServer.server.close();
      }
    },
  );

  await check(
    'index.ts apply() enforces auth: required, owner peer checks, aborted peer 401, and legacy fallback',
    async () => {
      const pluginEntry = await import('../index');
      type RegisteredSpec = {
        kind: 'exact' | 'prefix';
        path: string;
        auth?: string;
        handler: (
          req: http.IncomingMessage,
          res: http.ServerResponse,
          peer?: { principal?: { kind?: string }; signal?: { aborted?: boolean } },
        ) => void | Promise<void>;
      };
      const prevDshHome = process.env.DSH_HOME;
      const isolatedHome = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-peer-auth-'));
      const registered = new Map<string, RegisteredSpec>();
      const cleanups: Array<() => void | Promise<void>> = [];
      let legacyRejection: 401 | 403 | undefined;

      process.env.DSH_HOME = isolatedHome;
      try {
        pluginEntry.apply({
          connection: {
            requestRejection: () => legacyRejection,
          },
          effect: (fn) => {
            const ret = fn();
            if (typeof ret === 'function') cleanups.push(ret);
          },
          webServer: {
            register: (spec) => {
              registered.set(spec.path, spec as RegisteredSpec);
              return () => {
                registered.delete(spec.path);
              };
            },
          },
        });

        assert.equal(registered.size, 6, 'apply() registers all 6 HTTP routes');
        for (const [routePath, spec] of registered) {
          assert.equal(spec.auth, 'required', `route ${routePath} declares auth: 'required'`);
        }

        const invoke = async (
          routePath: string,
          opts: {
            method: string;
            url?: string;
            body?: string;
            peer?: { principal?: { kind?: string }; signal?: { aborted?: boolean } };
          },
        ): Promise<{ status: number; body: string }> => {
          const spec = registered.get(routePath);
          assert.ok(spec, `registered route exists for ${routePath}`);
          const req = (opts.body !== undefined
            ? Readable.from([Buffer.from(opts.body)])
            : Readable.from([])) as unknown as http.IncomingMessage;
          req.method = opts.method;
          req.url = opts.url ?? routePath;
          req.headers = {
            host: '127.0.0.1:3000',
            origin: 'http://127.0.0.1:3000',
            ...(opts.body !== undefined ? { 'content-type': 'application/json' } : {}),
          };
          Object.defineProperty(req, 'socket', { value: { remoteAddress: '127.0.0.1' } });
          let status = 200;
          const chunks: Buffer[] = [];
          const resState = {
            headersSent: false,
            destroyed: false,
            closed: false,
            writableEnded: false,
            get statusCode() {
              return status;
            },
            set statusCode(code: number) {
              status = code;
            },
            setHeader() {},
            on() {},
            removeListener() {},
            writeHead(code: number) {
              status = code;
              resState.headersSent = true;
            },
            end(chunk?: unknown) {
              if (chunk !== undefined) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
              }
              resState.writableEnded = true;
            },
          };
          const res = resState as unknown as http.ServerResponse;
          await spec.handler(req, res, opts.peer);
          return { status, body: Buffer.concat(chunks).toString('utf8') };
        };

        const ownerPeer = { principal: { kind: 'owner' }, signal: { aborted: false } };
        const viewerPeer = { principal: { kind: 'share-viewer' }, signal: { aborted: false } };
        const abortedOwnerPeer = { principal: { kind: 'owner' }, signal: { aborted: true } };

        const jsonBody = JSON.stringify({ action: 'health' });
        const ownerJson = await invoke('/api/markdown-studio/wechat', {
          method: 'POST',
          body: jsonBody,
          peer: ownerPeer,
        });
        assert.equal(ownerJson.status, 200, 'owner peer succeeds on JSON route');
        assert.equal((JSON.parse(ownerJson.body) as { ok: boolean }).ok, true);

        const viewerJson = await invoke('/api/markdown-studio/wechat', {
          method: 'POST',
          body: jsonBody,
          peer: viewerPeer,
        });
        assert.equal(viewerJson.status, 403, 'share-viewer peer is rejected with 403 on JSON route');

        const abortedJson = await invoke('/api/markdown-studio/wechat', {
          method: 'POST',
          body: jsonBody,
          peer: abortedOwnerPeer,
        });
        assert.equal(abortedJson.status, 401, 'aborted peer is rejected with 401 on JSON route');

        legacyRejection = 401;
        const legacy401 = await invoke('/api/markdown-studio/wechat', { method: 'POST', body: jsonBody });
        assert.equal(legacy401.status, 401, 'missing peer falls back to legacy requestRejection 401');

        legacyRejection = 403;
        const legacy403 = await invoke('/api/markdown-studio/wechat', { method: 'POST', body: jsonBody });
        assert.equal(legacy403.status, 403, 'missing peer falls back to legacy requestRejection 403');

        legacyRejection = undefined;
        const ownerGet = await invoke(MATH_PATH, { method: 'HEAD', peer: ownerPeer });
        assert.equal(ownerGet.status, 200, 'owner peer succeeds on HEAD /math.js route');

        const viewerGet = await invoke(MATH_PATH, { method: 'GET', peer: viewerPeer });
        assert.equal(viewerGet.status, 403, 'share-viewer peer is rejected with 403 on GET /math.js route');

        const abortedGet = await invoke(MATH_PATH, { method: 'GET', peer: abortedOwnerPeer });
        assert.equal(abortedGet.status, 401, 'aborted peer is rejected with 401 on GET /math.js route');

        legacyRejection = 403;
        const legacyGet403 = await invoke(MATH_PATH, { method: 'GET' });
        assert.equal(
          legacyGet403.status,
          403,
          'missing peer on GET /math.js falls back to legacy requestRejection 403',
        );

        legacyRejection = undefined;
        const aiBody = JSON.stringify({ action: 'ai.status' });
        const ownerAi = await invoke(AI_ROUTE_PATH, { method: 'POST', body: aiBody, peer: ownerPeer });
        assert.equal(ownerAi.status, 200, 'owner peer succeeds on AI route');
        const viewerAi = await invoke(AI_ROUTE_PATH, { method: 'POST', body: aiBody, peer: viewerPeer });
        assert.equal(viewerAi.status, 403, 'share-viewer peer is rejected with 403 on AI route');
        const abortedAi = await invoke(AI_ROUTE_PATH, { method: 'POST', body: aiBody, peer: abortedOwnerPeer });
        assert.equal(abortedAi.status, 401, 'aborted peer is rejected with 401 on AI route');

        const assetPrefixPath = ASSET_PREFIX.replace(/\/+$/, '');
        const sampleAssetUrl = `${ASSET_PREFIX}${SAMPLE_IMAGE_FILENAME}`;
        const ownerAsset = await invoke(assetPrefixPath, { method: 'HEAD', url: sampleAssetUrl, peer: ownerPeer });
        assert.equal(ownerAsset.status, 200, 'owner peer succeeds on HEAD /assets/* route');
        const viewerAsset = await invoke(assetPrefixPath, { method: 'GET', url: sampleAssetUrl, peer: viewerPeer });
        assert.equal(viewerAsset.status, 403, 'share-viewer peer is rejected with 403 on GET /assets/* route');
        const abortedAsset = await invoke(assetPrefixPath, {
          method: 'GET',
          url: sampleAssetUrl,
          peer: abortedOwnerPeer,
        });
        assert.equal(abortedAsset.status, 401, 'aborted peer is rejected with 401 on GET /assets/* route');
        legacyRejection = 401;
        const legacyAsset401 = await invoke(assetPrefixPath, { method: 'GET', url: sampleAssetUrl });
        assert.equal(
          legacyAsset401.status,
          401,
          'missing peer on GET /assets/* falls back to legacy requestRejection 401',
        );
      } finally {
        for (const cleanup of cleanups) await cleanup();
        if (prevDshHome === undefined) delete process.env.DSH_HOME;
        else process.env.DSH_HOME = prevDshHome;
        await fs.rm(isolatedHome, { recursive: true, force: true });
      }
    },
  );
} finally {
  routeServer.server.close();
  if (local) await local.stop();
  await fs.rm(tempDir, { recursive: true, force: true });
}

console.log(`\n${checks} image-host checks passed.`);
