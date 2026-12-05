import type * as ReactNamespace from 'react';
import { type AiClient, formatAiClientError } from '../adapters/ai-client';
import { loadWritingSkills, saveWritingSkills } from '../adapters/storage';
import type { SelectionRange } from '../domain/article';
import { computeTextDiff } from '../domain/text-diff';
import {
  type AiSessionPhase,
  allWritingSkills,
  applySkillPatches,
  BUILTIN_HUMANIZER_ID,
  buildCursorSkillPrompt,
  buildSelectionSkillPrompt,
  createCustomSkillId,
  findWritingSkill,
  hasMissingProtectedTokens,
  isSkillSessionBusy,
  MAX_CUSTOM_SKILLS,
  type ParsedSkillMarkdown,
  parseSkillMarkdown,
  removeCustomSkill,
  resolveActiveSkill,
  resolveSkillRunRange,
  type SkillPatch,
  sanitizeWritingSkillState,
  serializeSkillMarkdown,
  unwrapMarkdownFenceIfProse,
  upsertCustomSkill,
  type WritingSkill,
  type WritingSkillState,
} from '../domain/writing-skills';
import type { EditorDiffTransition, EditorInlineBlock } from '../domain/editor-types';
import { useDebouncedKeyTask, useLatest, useMountDisposable } from '../runtime/react-lifecycle';

type Notify = (text: string, tone?: 'success' | 'error' | 'info') => void;
const EMPTY_INLINE_BLOCKS: readonly EditorInlineBlock[] = [];

export interface AiReviewSession {
  status: AiSessionPhase;
  skill: WritingSkill;
  baseMarkdown: string;
  selectionRange: SelectionRange;
  streamText: string;
  patches: SkillPatch[];
  error: string;
}

export interface SaveSkillInput {
  id: string | null;
  name: string;
  description: string;
  instructions: string;
  setAsDefault: boolean;
  allowEmptySelection?: boolean;
}

export interface UseWritingSkillsOptions {
  React: typeof ReactNamespace;
  t: (key: string) => string;
  locale?: 'zh' | 'en';
  notify: Notify;
  aiClient: AiClient;
  markdown?: string;
  title: () => string;
  editorValue: () => string;
  selection: () => SelectionRange;
  setMarkdown: (next: string, opts?: { boundary?: boolean; prevSelection?: SelectionRange }) => void;
  focusEditor?: () => void;
  download: (name: string, content: Blob | string, mime: string) => boolean;
}

export interface WritingSkillsApi {
  skillState: WritingSkillState;
  skills: WritingSkill[];
  activeSkill: WritingSkill;
  managerOpen: boolean;
  managerTargetId: string | null;
  session: AiReviewSession | null;
  diffTransition: EditorDiffTransition | null;
  previewMarkdown: (rawMarkdown: string) => string;
  buildInlineBlocks: () => EditorInlineBlock[];
  setSkillStateAll: (next: WritingSkillState) => void;
  selectSkill: (id: string) => void;
  openManager: (targetId?: string | null) => void;
  closeManager: () => void;
  saveCustom: (input: SaveSkillInput) => WritingSkill | null;
  deleteCustom: (id: string) => void;
  exportSkill: (skill: WritingSkill) => void;
  importSkillText: (file: File | null | undefined) => Promise<ParsedSkillMarkdown | null>;
  runSkill: (overrideSkill?: WritingSkill) => Promise<void>;
  retrySession: () => void;
  acceptPatch: (id: string) => void;
  dismissPatch: (id: string) => void;
  cancelSession: () => void;
  resetSession: () => void;
}

function buildSelectionStreamingBlock(
  session: AiReviewSession,
  t: (key: string) => string,
  onCancel: () => void,
  onRetry: () => void,
): EditorInlineBlock {
  const isErr = session.status === 'error';
  const isInsert = session.selectionRange.start === session.selectionRange.end;
  return {
    id: 'sel-stream',
    from: session.selectionRange.start,
    to: session.selectionRange.end,
    text: isErr ? session.error : session.streamText || t(isInsert ? 'ai.generatingInsert' : 'ai.generating'),
    status: session.status,
    ariaLabel: t(isInsert ? 'ai.inlineInsertLabel' : 'ai.inlineCardLabel'),
    primaryLabel: t(isInsert ? 'ai.insert' : 'ai.replace'),
    secondaryLabel: session.status === 'streaming' ? t('ai.stop') : t('ai.discard'),
    retryLabel: isErr ? t('ai.retry') : undefined,
    onPrimary: onCancel,
    onSecondary: onCancel,
    onRetry: isErr ? onRetry : undefined,
  };
}

function buildPatchInlineBlock(
  patch: SkillPatch,
  t: (key: string) => string,
  onAccept: () => void,
  onDismiss: () => void,
): EditorInlineBlock {
  const isInsert = patch.start === patch.end;
  const warn =
    !isInsert && hasMissingProtectedTokens(patch.original, patch.replacement) ? t('ai.syntaxWarn') : undefined;
  const diff = isInsert ? null : computeTextDiff(patch.original, patch.replacement);
  return {
    id: patch.id,
    from: patch.start,
    to: patch.end,
    text: patch.replacement,
    delParts: diff?.delParts,
    addParts: diff?.addParts,
    delOffsets: diff?.delOffsets,
    status: 'ready',
    ariaLabel: t(isInsert ? 'ai.inlineInsertLabel' : 'ai.inlineCardLabel'),
    warning: warn,
    primaryLabel: t(isInsert ? 'ai.insert' : 'ai.replace'),
    secondaryLabel: t('ai.discard'),
    onPrimary: onAccept,
    onSecondary: onDismiss,
  };
}

function isPartialInlineSpan(markdown: string, start: number, end: number): boolean {
  const lineStart = start > 0 ? markdown.lastIndexOf('\n', start - 1) + 1 : 0;
  const nextNl = markdown.indexOf('\n', end);
  const lineEnd = nextNl < 0 ? markdown.length : nextNl;
  return start > lineStart || end < lineEnd;
}

function toAcceptTransition(seq: number, patch: SkillPatch, baseMarkdown: string): EditorDiffTransition {
  if (patch.start === patch.end) {
    return {
      kind: 'accept',
      seq,
      from: patch.start,
      to: patch.start + patch.replacement.length,
      inlinePhrase: false,
      ghostParts: [],
      offsets: [{ fromOffset: 0, toOffset: patch.replacement.length }],
    };
  }
  const diff = computeTextDiff(patch.original, patch.replacement);
  const inlinePhrase = isPartialInlineSpan(baseMarkdown, patch.start, patch.end);
  return {
    kind: 'accept',
    seq,
    from: patch.start,
    to: patch.start + patch.replacement.length,
    inlinePhrase,
    ghostParts: inlinePhrase ? diff.addParts : diff.delParts,
    offsets: diff.addOffsets,
  };
}

function toRejectTransition(seq: number, patch: SkillPatch): EditorDiffTransition {
  const diff = computeTextDiff(patch.original, patch.replacement);
  return {
    kind: 'reject',
    seq,
    from: patch.start,
    to: patch.end,
    ghostParts: diff.addParts,
    offsets: diff.delOffsets,
  };
}

export function useWritingSkills(options: UseWritingSkillsOptions): WritingSkillsApi {
  const React = options.React;
  const t = options.t;
  const [skillState, setSkillState] = React.useState<WritingSkillState>(() => loadWritingSkills());
  const [managerOpen, setManagerOpen] = React.useState(false);
  const [managerTargetId, setManagerTargetId] = React.useState<string | null>(null);
  const [session, setSession] = React.useState<AiReviewSession | null>(null);
  const [diffTransitionState, setDiffTransitionState] = React.useState<{
    value: EditorDiffTransition;
    expectedMarkdown?: string;
  } | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  const transitionTimerRef = React.useRef<number | null>(null);
  const transitionSeqRef = React.useRef(0);
  const skillStateRef = React.useRef(skillState);
  const sessionRef = useLatest(React, session);
  const diffTransitionStateRef = useLatest(React, diffTransitionState);
  const optionsRef = useLatest(React, options);

  const clearTransitionTimer = (): void => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  const startDiffTransition = (next: EditorDiffTransition, durationMs: number, expectedMarkdown?: string): void => {
    clearTransitionTimer();
    setDiffTransitionState({ value: next, expectedMarkdown });
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setDiffTransitionState(null);
    }, durationMs);
  };

  const rejectReadyPatch = (patch: SkillPatch): void => {
    transitionSeqRef.current += 1;
    setSession(null);
    startDiffTransition(toRejectTransition(transitionSeqRef.current, patch), 240, optionsRef.current.markdown);
    optionsRef.current.focusEditor?.();
  };

  const commitSkillState = (next: WritingSkillState): { state: WritingSkillState; persisted: boolean } => {
    const clean = sanitizeWritingSkillState(next);
    skillStateRef.current = clean;
    setSkillState(clean);
    const persisted = saveWritingSkills(clean);
    return { state: clean, persisted };
  };

  const resetSession = (): void => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    clearTransitionTimer();
    setDiffTransitionState(null);
    setSession(null);
  };

  const cancelSession = (): void => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    const active = sessionRef.current;
    if (active && active.status === 'ready' && active.patches.length > 0) {
      rejectReadyPatch(active.patches[0]);
      return;
    }
    setSession(null);
    optionsRef.current.focusEditor?.();
  };

  const sessionStale = Boolean(options.markdown !== undefined && session && session.baseMarkdown !== options.markdown);
  const transitionStale = Boolean(
    options.markdown !== undefined &&
      diffTransitionState !== null &&
      diffTransitionState.expectedMarkdown !== undefined &&
      diffTransitionState.expectedMarkdown !== options.markdown,
  );

  useDebouncedKeyTask(React, String(options.markdown ?? ''), 0, sessionStale || transitionStale, () => {
    if (sessionRef.current && sessionRef.current.baseMarkdown !== optionsRef.current.markdown) {
      resetSession();
    } else if (
      diffTransitionStateRef.current?.expectedMarkdown !== undefined &&
      diffTransitionStateRef.current.expectedMarkdown !== optionsRef.current.markdown
    ) {
      clearTransitionTimer();
      setDiffTransitionState(null);
    }
  });

  useMountDisposable(React, () => () => {
    if (abortRef.current) abortRef.current.abort();
    clearTransitionTimer();
  });

  const selectSkill = (id: string): void => {
    const found = findWritingSkill(skillStateRef.current, id);
    if (!found) return;
    commitSkillState({ ...skillStateRef.current, activeSkillId: found.id });
  };

  const canSaveCustom = (current: WritingSkillState, id?: string | null): boolean => {
    if (current.customSkills.length < MAX_CUSTOM_SKILLS) return true;
    return Boolean(id && id !== BUILTIN_HUMANIZER_ID && current.customSkills.some((item) => item.id === id));
  };

  const resolveNextActiveSkillId = (currentActiveId: string, savedId: string, setAsDefault: boolean): string => {
    if (setAsDefault) return savedId;
    return currentActiveId === savedId ? BUILTIN_HUMANIZER_ID : currentActiveId;
  };

  const resolveSkillSaveId = (id?: string | null): string =>
    id && id !== BUILTIN_HUMANIZER_ID ? id : createCustomSkillId();

  const notifySkillPersistence = (persisted: boolean, okKey: string): void => {
    optionsRef.current.notify(t(persisted ? okKey : 'storage.saveFailed'), persisted ? 'success' : 'error');
  };

  const saveCustom = (input: SaveSkillInput): WritingSkill | null => {
    const name = input.name.trim();
    const instructions = input.instructions.trim();
    if (!name || !instructions) return null;
    const current = skillStateRef.current;
    if (!canSaveCustom(current, input.id)) {
      optionsRef.current.notify(t('ai.skillLimitReached'), 'error');
      return null;
    }
    const id = resolveSkillSaveId(input.id);
    const saved: WritingSkill = {
      id,
      name,
      description: input.description.trim(),
      instructions,
      ...(input.allowEmptySelection ? { allowEmptySelection: true } : {}),
    };
    const nextList = upsertCustomSkill(current.customSkills, saved);
    const activeSkillId = resolveNextActiveSkillId(current.activeSkillId, id, input.setAsDefault);
    const { state: committed, persisted } = commitSkillState({ activeSkillId, customSkills: nextList });
    notifySkillPersistence(persisted, 'ai.skillSaved');
    return findWritingSkill(committed, id) || saved;
  };

  const deleteCustom = (id: string): void => {
    if (id === BUILTIN_HUMANIZER_ID) return;
    const current = skillStateRef.current;
    const nextList = removeCustomSkill(current.customSkills, id);
    const activeSkillId = current.activeSkillId === id ? BUILTIN_HUMANIZER_ID : current.activeSkillId;
    const { persisted } = commitSkillState({ activeSkillId, customSkills: nextList });
    notifySkillPersistence(persisted, 'ai.skillDeleted');
  };

  const exportSkill = (skill: WritingSkill): void => {
    const live = optionsRef.current;
    const safeFile = (skill.name.replace(/[\\/:*?"<>|\s]+/g, '-') || 'skill') + '.SKILL.md';
    if (live.download(safeFile, serializeSkillMarkdown(skill), 'text/markdown;charset=utf-8')) {
      live.notify(live.t('ai.skillExported'));
    }
  };

  const importSkillText = async (file: File | null | undefined): Promise<ParsedSkillMarkdown | null> => {
    if (!file) return null;
    try {
      if (file.size > 1_000_000) throw new Error('skill file too large');
      const raw = await file.text();
      if (!raw.trim()) throw new Error('empty skill file');
      const baseName =
        file.name.replace(/(?:\.skill)?\.md$/i, '').trim() || optionsRef.current.t('ai.defaultCustomName');
      const parsed = parseSkillMarkdown(raw, baseName);
      if (!parsed.instructions.trim()) throw new Error('empty skill instructions');
      return parsed;
    } catch {
      optionsRef.current.notify(optionsRef.current.t('ai.skillImportFailed'), 'error');
      return null;
    }
  };

  const runSelectionFlow = async (
    skill: WritingSkill,
    markdown: string,
    range: SelectionRange,
    controller: AbortController,
  ): Promise<void> => {
    const liveStart = optionsRef.current;
    const isCursorInsert = range.start === range.end;
    const selectedText = isCursorInsert ? '' : markdown.slice(range.start, range.end);
    const { system, prompt } = isCursorInsert
      ? buildCursorSkillPrompt({
          skill,
          title: liveStart.title(),
          markdown,
          cursor: range.start,
        })
      : buildSelectionSkillPrompt({
          skill,
          title: liveStart.title(),
          markdown,
          start: range.start,
          end: range.end,
        });
    setSession({
      status: 'streaming',
      skill,
      baseMarkdown: markdown,
      selectionRange: range,
      streamText: '',
      patches: [],
      error: '',
    });
    let raw = '';
    const res = await liveStart.aiClient.stream({
      system,
      prompt,
      signal: controller.signal,
      onDelta: (delta) => {
        if (abortRef.current !== controller || controller.signal.aborted) return;
        raw += delta;
        setSession((prev) => (prev ? { ...prev, streamText: raw.trimEnd() } : null));
      },
    });
    if (abortRef.current !== controller || controller.signal.aborted) return;
    const rawUnwrapped = unwrapMarkdownFenceIfProse((raw || res.text).trimEnd(), selectedText).replace(/\r\n?/g, '\n');
    const unwrappedRaw = !selectedText.startsWith('\n') ? rawUnwrapped.replace(/^\n+/, '') : rawUnwrapped;
    const cleanText = unwrappedRaw.trim();
    if (!cleanText || (!isCursorInsert && cleanText === selectedText.trim())) {
      setSession(null);
      optionsRef.current.notify(
        optionsRef.current.t(isCursorInsert ? 'ai.emptyGeneration' : 'ai.noChangesNeeded'),
        'info',
      );
      optionsRef.current.focusEditor?.();
      return;
    }
    const isInlineSpan = !isCursorInsert && !selectedText.includes('\n');
    const leadSpace = isInlineSpan ? /^[ \t]+/.exec(selectedText)?.[0] || '' : '';
    const trailSpace = isInlineSpan ? /[ \t]+$/.exec(selectedText)?.[0] || '' : '';
    const replacement = isInlineSpan ? leadSpace + cleanText + trailSpace : unwrappedRaw;
    const patch: SkillPatch = {
      id: 'S1',
      start: range.start,
      end: range.end,
      original: selectedText,
      replacement,
    };
    setSession((prev) => (prev ? { ...prev, status: 'ready', patches: [patch] } : null));
  };

  const executeSkillRun = async (skill: WritingSkill, markdown: string, range: SelectionRange): Promise<void> => {
    if (abortRef.current) abortRef.current.abort();
    clearTransitionTimer();
    setDiffTransitionState(null);
    optionsRef.current.focusEditor?.();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await runSelectionFlow(skill, markdown, range, controller);
    } catch (error) {
      if (abortRef.current !== controller || controller.signal.aborted) return;
      const msg = formatAiClientError(error, optionsRef.current.t);
      // The inline review card (and the fallback banner) already surface the error; no duplicate toast.
      setSession((prev) => (prev ? { ...prev, status: 'error', error: msg } : null));
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  const runSkill = async (overrideSkill?: WritingSkill): Promise<void> => {
    if (isSkillSessionBusy(sessionRef.current?.status)) return;
    const live = optionsRef.current;
    const markdown = live.editorValue();
    const resolvedOverride = overrideSkill ? findWritingSkill(skillStateRef.current, overrideSkill.id) : null;
    const skill = resolvedOverride || resolveActiveSkill(skillStateRef.current);
    const range = resolveSkillRunRange(markdown, skill, live.selection());
    if (!range) return;
    if (resolvedOverride && resolvedOverride.id !== skillStateRef.current.activeSkillId) {
      commitSkillState({ ...skillStateRef.current, activeSkillId: resolvedOverride.id });
    }
    await executeSkillRun(skill, markdown, range);
  };

  const retrySession = (): void => {
    const active = sessionRef.current;
    if (!active || active.status !== 'error') return;
    const markdown = optionsRef.current.editorValue();
    const candidate = findWritingSkill(skillStateRef.current, active.skill.id) || active.skill;
    const range = resolveSkillRunRange(markdown, candidate, active.selectionRange);
    if (range) void executeSkillRun(candidate, markdown, range);
  };

  const acceptPatch = (id: string): void => {
    const active = sessionRef.current;
    if (!active) return;
    const target = active.patches.find((p) => p.id === id);
    if (!target) return;
    const live = optionsRef.current;
    const beforeMd = live.editorValue();
    if (beforeMd.slice(target.start, target.end) !== target.original) {
      resetSession();
      return;
    }
    const afterMd = applySkillPatches(beforeMd, [target]);
    transitionSeqRef.current += 1;
    live.setMarkdown(afterMd, { boundary: true, prevSelection: live.selection() });
    setSession(null);
    startDiffTransition(toAcceptTransition(transitionSeqRef.current, target, beforeMd), 640, afterMd);
    live.focusEditor?.();
  };

  const dismissPatch = (id: string): void => {
    const active = sessionRef.current;
    if (!active) return;
    const target = active.patches.find((p) => p.id === id);
    if (target) rejectReadyPatch(target);
  };

  const previewMarkdown = (rawMarkdown: string): string => {
    if (!session || rawMarkdown !== session.baseMarkdown) return rawMarkdown;
    if (session.patches.length > 0) return applySkillPatches(rawMarkdown, session.patches);
    if (session.status === 'streaming' && session.streamText.trim()) {
      const { start, end } = session.selectionRange;
      if (start >= 0 && end <= rawMarkdown.length && start <= end) {
        return rawMarkdown.slice(0, start) + session.streamText + rawMarkdown.slice(end);
      }
    }
    return rawMarkdown;
  };

  const memoInlineBlocks = React.useMemo<readonly EditorInlineBlock[]>(() => {
    if (!session) return EMPTY_INLINE_BLOCKS;
    if (session.patches.length === 0) {
      return [buildSelectionStreamingBlock(session, t, cancelSession, retrySession)];
    }
    return session.patches.map((patch) =>
      buildPatchInlineBlock(
        patch,
        t,
        () => {
          acceptPatch(patch.id);
        },
        () => {
          dismissPatch(patch.id);
        },
      ),
    );
  }, [session, t, options.locale]);

  const buildInlineBlocks = (): EditorInlineBlock[] => memoInlineBlocks as EditorInlineBlock[];

  const localizeBuiltin = (item: WritingSkill): WritingSkill =>
    item.id === BUILTIN_HUMANIZER_ID ? { ...item, name: t('ai.builtinName'), description: t('ai.builtinDesc') } : item;

  return {
    skillState,
    skills: allWritingSkills(skillState).map(localizeBuiltin),
    activeSkill: localizeBuiltin(resolveActiveSkill(skillState)),
    managerOpen,
    managerTargetId,
    session,
    diffTransition: transitionStale ? null : (diffTransitionState?.value ?? null),
    previewMarkdown,
    buildInlineBlocks,
    setSkillStateAll: commitSkillState,
    selectSkill,
    openManager: (targetId = null) => {
      clearTransitionTimer();
      setDiffTransitionState(null);
      setManagerTargetId(targetId);
      setManagerOpen(true);
    },
    closeManager: () => {
      setManagerOpen(false);
    },
    saveCustom,
    deleteCustom,
    exportSkill,
    importSkillText,
    runSkill,
    retrySession,
    acceptPatch,
    dismissPatch,
    cancelSession,
    resetSession,
  };
}
