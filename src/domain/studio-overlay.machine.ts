export type SurfaceViewMode = 'split' | 'edit' | 'preview';
export type SurfaceImmersiveMode = 'write' | 'preview' | null;
export type AiSessionPhase = 'none' | 'streaming' | 'ready' | 'error';
export type ParentModalKind = 'none' | 'library' | 'workspace' | 'skills';
export type ChildModalKind = 'none' | 'confirm' | 'importMode' | 'mergeReview';
export type UnifiedEscapeAction =
  | 'none'
  | 'close-menu'
  | 'close-drawer'
  | 'close-slash'
  | 'close-outline'
  | 'close-search'
  | 'cancel-ai'
  | 'clear-bubble'
  | 'exit-immersive';
export type EditorEscapeOutcome = 'close-search' | 'cancel-ai' | 'defer' | false;

export interface StudioShellState {
  drawerOpen: boolean;
  drawerTab: 'theme' | 'help';
  drawerNavSeq: number;
  cssWorkbench: { open: boolean; targetId: string | null; seq: number };
  liveCssDraft: string;
  immersive: SurfaceImmersiveMode;
  menuOpen: boolean;
  outlineOpen: boolean;
  overlayEpoch: number;
}

type StudioShellOverlayAction =
  | { type: 'DISMISS_TRANSIENT'; keepDrawer?: boolean; keepMenu?: boolean }
  | { type: 'TOGGLE_DRAWER' }
  | { type: 'OPEN_DRAWER_TAB'; tab: 'theme' | 'help' }
  | { type: 'SET_DRAWER_TAB'; tab: 'theme' | 'help' }
  | { type: 'CLOSE_DRAWER' }
  | { type: 'SET_MENU_OPEN'; open: boolean }
  | { type: 'TOGGLE_OUTLINE' }
  | { type: 'SET_OUTLINE_OPEN'; open: boolean };

type StudioShellModeAction =
  | { type: 'OPEN_CSS_WORKBENCH'; targetId: string | null; draftCss: string }
  | { type: 'CLOSE_CSS_WORKBENCH' }
  | { type: 'SET_LIVE_CSS_DRAFT'; css: string }
  | { type: 'ENTER_IMMERSIVE'; mode: 'write' | 'preview' }
  | { type: 'SWITCH_IMMERSIVE'; mode: 'write' | 'preview' }
  | { type: 'EXIT_IMMERSIVE' };

export type StudioShellAction = StudioShellOverlayAction | StudioShellModeAction;

export function initialStudioShellState(): StudioShellState {
  return {
    drawerOpen: false,
    drawerTab: 'theme',
    drawerNavSeq: 0,
    cssWorkbench: { open: false, targetId: null, seq: 0 },
    liveCssDraft: '',
    immersive: null,
    menuOpen: false,
    outlineOpen: false,
    overlayEpoch: 0,
  };
}

function dismissShellTransient(
  state: StudioShellState,
  opts?: { keepDrawer?: boolean; keepMenu?: boolean },
): StudioShellState {
  return {
    ...state,
    drawerOpen: opts?.keepDrawer ? state.drawerOpen : false,
    menuOpen: opts?.keepMenu ? state.menuOpen : false,
    outlineOpen: false,
    overlayEpoch: state.overlayEpoch + 1,
  };
}

function isShellOverlayAction(action: StudioShellAction): action is StudioShellOverlayAction {
  return (
    action.type === 'DISMISS_TRANSIENT' ||
    action.type === 'TOGGLE_DRAWER' ||
    action.type === 'OPEN_DRAWER_TAB' ||
    action.type === 'SET_DRAWER_TAB' ||
    action.type === 'CLOSE_DRAWER' ||
    action.type === 'SET_MENU_OPEN' ||
    action.type === 'TOGGLE_OUTLINE' ||
    action.type === 'SET_OUTLINE_OPEN'
  );
}

function reduceShellOverlayAction(state: StudioShellState, action: StudioShellOverlayAction): StudioShellState {
  switch (action.type) {
    case 'DISMISS_TRANSIENT':
      return dismissShellTransient(state, action);
    case 'TOGGLE_DRAWER':
      return {
        ...dismissShellTransient(state),
        drawerOpen: !state.drawerOpen,
        drawerTab: state.drawerOpen ? state.drawerTab : 'theme',
      };
    case 'OPEN_DRAWER_TAB':
      return {
        ...dismissShellTransient(state, { keepDrawer: true }),
        drawerOpen: true,
        drawerTab: action.tab,
        drawerNavSeq: state.drawerNavSeq + 1,
      };
    case 'SET_DRAWER_TAB':
      return state.drawerTab === action.tab ? state : { ...state, drawerTab: action.tab };
    case 'CLOSE_DRAWER':
      return state.drawerOpen ? { ...state, drawerOpen: false } : state;
    case 'SET_MENU_OPEN':
      if (action.open === state.menuOpen) return state;
      return action.open
        ? { ...dismissShellTransient(state, { keepDrawer: true, keepMenu: true }), menuOpen: true }
        : { ...state, menuOpen: false };
    case 'TOGGLE_OUTLINE':
      return { ...state, outlineOpen: !state.outlineOpen };
    case 'SET_OUTLINE_OPEN':
      return state.outlineOpen === action.open ? state : { ...state, outlineOpen: action.open };
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

function reduceShellModeAction(state: StudioShellState, action: StudioShellModeAction): StudioShellState {
  switch (action.type) {
    case 'OPEN_CSS_WORKBENCH':
      return {
        ...dismissShellTransient(state),
        cssWorkbench: { open: true, targetId: action.targetId, seq: state.cssWorkbench.seq + 1 },
        liveCssDraft: action.draftCss,
      };
    case 'CLOSE_CSS_WORKBENCH':
      return {
        ...state,
        cssWorkbench: state.cssWorkbench.open
          ? { open: false, targetId: null, seq: state.cssWorkbench.seq }
          : state.cssWorkbench,
        liveCssDraft: '',
      };
    case 'SET_LIVE_CSS_DRAFT':
      return state.liveCssDraft === action.css ? state : { ...state, liveCssDraft: action.css };
    case 'ENTER_IMMERSIVE':
      return {
        ...dismissShellTransient(state),
        cssWorkbench: state.cssWorkbench.open
          ? { open: false, targetId: null, seq: state.cssWorkbench.seq }
          : state.cssWorkbench,
        liveCssDraft: '',
        immersive: action.mode,
      };
    case 'SWITCH_IMMERSIVE':
      return { ...dismissShellTransient(state), immersive: action.mode };
    case 'EXIT_IMMERSIVE':
      return { ...dismissShellTransient(state), immersive: null };
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

export function reduceStudioShellState(state: StudioShellState, action: StudioShellAction): StudioShellState {
  return isShellOverlayAction(action) ? reduceShellOverlayAction(state, action) : reduceShellModeAction(state, action);
}

export const NARROW_CONTAINER_PX = 720;

export interface PaneVisibility {
  showMarkdownEditor: boolean;
  showCssWorkbench: boolean;
  showPreview: boolean;
}

export interface StudioSurfaceState {
  immersive: SurfaceImmersiveMode;
  view: SurfaceViewMode;
  cssWorkbenchOpen: boolean;
  narrow: boolean;
  menuOpen: boolean;
  drawerOpen: boolean;
  slashOpen: boolean;
  outlineOpen: boolean;
  searchOpen: boolean;
  aiSession: AiSessionPhase;
  parentModal: ParentModalKind;
  childModal: ChildModalKind;
  bubbleVisible: boolean;
}

type StudioModalEvent =
  | { type: 'OPEN_PARENT_MODAL'; modal: Exclude<ParentModalKind, 'none'> }
  | { type: 'CLOSE_PARENT_MODAL' }
  | { type: 'OPEN_CHILD_MODAL'; modal: Exclude<ChildModalKind, 'none'> }
  | { type: 'CLOSE_CHILD_MODAL' };

type StudioOverlayEvent =
  | { type: 'TOGGLE_MENU' }
  | { type: 'TOGGLE_DRAWER' }
  | { type: 'OPEN_SLASH' }
  | { type: 'TOGGLE_OUTLINE' }
  | { type: 'OPEN_SEARCH' }
  | { type: 'SHOW_BUBBLE' }
  | { type: 'SCROLL_EDITOR' };

type StudioAiEvent = { type: 'START_AI' } | { type: 'AI_READY' } | { type: 'AI_ERROR' } | { type: 'CANCEL_AI' };

type StudioViewWorkbenchEvent =
  | { type: 'SET_VIEW'; view: SurfaceViewMode }
  | { type: 'EXTERNAL_VIEW_CHANGE'; view: SurfaceViewMode }
  | { type: 'RESIZE'; narrow: boolean }
  | { type: 'OPEN_CSS_WORKBENCH' }
  | { type: 'CLOSE_CSS_WORKBENCH' };

type StudioCoreSurfaceEvent =
  | { type: 'ENTER_IMMERSIVE' }
  | { type: 'SWITCH_IMMERSIVE'; mode: 'write' | 'preview' }
  | { type: 'EXIT_IMMERSIVE' }
  | { type: 'RESET_EDITOR' }
  | { type: 'REPLACE_DOCUMENT' }
  | { type: 'ESCAPE'; target: 'editor' | 'drawer' | 'document' };

export type StudioSurfaceEvent =
  | StudioModalEvent
  | StudioOverlayEvent
  | StudioAiEvent
  | StudioViewWorkbenchEvent
  | StudioCoreSurfaceEvent;

export function shouldApplyAiPreview(cssOpen: boolean, hasAiSession: boolean): boolean {
  return !cssOpen && hasAiSession;
}

export function isFullscreenDrawer(drawerOpen: boolean, containerWidth: number): boolean {
  return drawerOpen && containerWidth <= NARROW_CONTAINER_PX;
}

export function shouldKeepDrawerOnNavigation(containerWidth: number): boolean {
  return containerWidth > NARROW_CONTAINER_PX;
}

export function canFocusMarkdownEditor(flags: {
  hasModal: boolean;
  showMarkdownEditor: boolean;
  fullscreenDrawer?: boolean;
}): boolean {
  return !flags.hasModal && flags.showMarkdownEditor && !flags.fullscreenDrawer;
}

export function computePaneVisibility(immersive: SurfaceImmersiveMode, view: string, cssOpen: boolean): PaneVisibility {
  const leftVisible = immersive ? immersive === 'write' : view !== 'preview';
  const showPreview = immersive ? immersive === 'preview' : view !== 'edit';
  return {
    showMarkdownEditor: leftVisible && !cssOpen,
    showCssWorkbench: leftVisible && cssOpen,
    showPreview,
  };
}

export function isParentModalOpen(open: boolean, childOpen: boolean, promptA?: unknown, promptB?: unknown): boolean {
  return Boolean(open && !childOpen && !promptA && !promptB);
}

export function shouldKeepCssWorkbenchOnViewChange(
  cssOpen: boolean,
  containerWidth: number,
  nextView: SurfaceViewMode,
): boolean {
  return cssOpen && (nextView === 'split' || containerWidth <= NARROW_CONTAINER_PX);
}

export function shouldRestoreSplitOnResize(cssOpen: boolean, view: string, containerWidth: number): boolean {
  return cssOpen && view !== 'split' && containerWidth > NARROW_CONTAINER_PX;
}

export function canOpenSlashMenu(flags: {
  showMarkdownEditor: boolean;
  hasModal: boolean;
  hasAiSession: boolean;
  fullscreenDrawer?: boolean;
  hasDiffTransition?: boolean;
}): boolean {
  return (
    flags.showMarkdownEditor &&
    !flags.hasModal &&
    !flags.hasAiSession &&
    !flags.fullscreenDrawer &&
    !flags.hasDiffTransition
  );
}

export function canShowSelectionBubble(flags: {
  showMarkdownEditor: boolean;
  hasModal: boolean;
  hasAiSession: boolean;
  outlineOpen: boolean;
  slashOpen: boolean;
  menuOpen: boolean;
  fullscreenDrawer?: boolean;
}): boolean {
  return (
    flags.showMarkdownEditor &&
    !flags.hasModal &&
    !flags.hasAiSession &&
    !flags.outlineOpen &&
    !flags.slashOpen &&
    !flags.menuOpen &&
    !flags.fullscreenDrawer
  );
}

export function resolveEditorEscapeOutcome(flags: {
  menuOpen: boolean;
  hasDomMenu?: boolean;
  outlineOpen: boolean;
  showMarkdownEditor: boolean;
  searchOpen: boolean;
  hasAiSession: boolean;
  bubbleVisible?: boolean;
  fullscreenDrawer?: boolean;
}): EditorEscapeOutcome {
  if (flags.menuOpen || flags.hasDomMenu || flags.outlineOpen || flags.fullscreenDrawer) return 'defer';
  if (!flags.showMarkdownEditor) return false;
  if (flags.searchOpen) return 'close-search';
  if (flags.hasAiSession) return 'cancel-ai';
  if (flags.bubbleVisible) return 'defer';
  return false;
}

export function canHandleImmersiveShortcutPolicy(
  flags: {
    hasModal: boolean;
    showMarkdownEditor: boolean;
    searchOpen: boolean;
    slashOpen: boolean;
    outlineOpen: boolean;
    hasAiSession: boolean;
    menuOpen: boolean;
    drawerOpen: boolean;
  },
  action: 'toggle' | 'exit',
): boolean {
  if (flags.hasModal) return false;
  if (action === 'toggle') return true;
  const editorBlocking =
    flags.showMarkdownEditor && (flags.searchOpen || flags.slashOpen || flags.outlineOpen || flags.hasAiSession);
  return !(editorBlocking || flags.menuOpen || flags.drawerOpen);
}

export interface UnifiedEscapeFlags {
  hasModal: boolean;
  hasDomMenu?: boolean;
  menuOpen: boolean;
  drawerOpen: boolean;
  fullscreenDrawer: boolean;
  inDrawer: boolean;
  inEditor: boolean;
  showMarkdownEditor: boolean;
  slashOpen: boolean;
  outlineOpen: boolean;
  searchOpen: boolean;
  hasAiSession: boolean;
  bubbleVisible?: boolean;
  immersive: SurfaceImmersiveMode;
}

/**
 * Single authoritative LIFO Escape priority ladder shared between the runtime
 * keyboard router (`useStudioKeyboard`) and the exhaustive formal model (`applyEscape`).
 */
export function resolveStudioEscape(flags: UnifiedEscapeFlags): UnifiedEscapeAction {
  if (flags.hasModal) return 'none';
  if (flags.menuOpen) return 'close-menu';
  if (flags.hasDomMenu) return 'none';
  if (flags.fullscreenDrawer || (flags.drawerOpen && flags.inDrawer)) return 'close-drawer';
  if (flags.showMarkdownEditor) {
    if (flags.slashOpen) return 'close-slash';
    if (flags.outlineOpen) return 'close-outline';
    if (flags.searchOpen) return 'close-search';
    if (flags.hasAiSession) return 'cancel-ai';
    if (flags.bubbleVisible) return 'clear-bubble';
  }
  if (flags.drawerOpen && !flags.inEditor) return 'close-drawer';
  if (flags.immersive && canHandleImmersiveShortcutPolicy(flags, 'exit')) return 'exit-immersive';
  return 'none';
}

export function initialStudioSurfaceState(narrow = false): StudioSurfaceState {
  return {
    immersive: null,
    view: 'split',
    cssWorkbenchOpen: false,
    narrow,
    menuOpen: false,
    drawerOpen: false,
    slashOpen: false,
    outlineOpen: false,
    searchOpen: false,
    aiSession: 'none',
    parentModal: 'none',
    childModal: 'none',
    bubbleVisible: false,
  };
}

export function hasSurfaceModal(state: StudioSurfaceState): boolean {
  return state.parentModal !== 'none' || state.childModal !== 'none';
}

export function effectiveBubbleVisible(state: StudioSurfaceState): boolean {
  const panes = computePaneVisibility(state.immersive, state.view, state.cssWorkbenchOpen);
  return (
    state.bubbleVisible &&
    canShowSelectionBubble({
      showMarkdownEditor: panes.showMarkdownEditor,
      hasModal: hasSurfaceModal(state),
      hasAiSession: state.aiSession !== 'none',
      outlineOpen: state.outlineOpen,
      slashOpen: state.slashOpen,
      menuOpen: state.menuOpen,
      fullscreenDrawer: isFullscreenDrawer(state.drawerOpen, state.narrow ? 640 : 1024),
    })
  );
}

function dismissTransient(
  state: StudioSurfaceState,
  opts?: { keepSearch?: boolean; keepDrawer?: boolean; keepMenu?: boolean },
): StudioSurfaceState {
  return {
    ...state,
    drawerOpen: opts?.keepDrawer ? state.drawerOpen : false,
    menuOpen: opts?.keepMenu ? state.menuOpen : false,
    slashOpen: false,
    outlineOpen: false,
    bubbleVisible: false,
    searchOpen: opts?.keepSearch ? state.searchOpen : false,
  };
}

function applyEscape(state: StudioSurfaceState, target: 'editor' | 'drawer' | 'document'): StudioSurfaceState {
  if (state.childModal !== 'none') return { ...state, childModal: 'none' };
  if (state.parentModal !== 'none') return { ...state, parentModal: 'none' };
  const panes = computePaneVisibility(state.immersive, state.view, state.cssWorkbenchOpen);
  const fullscreenDrawer = isFullscreenDrawer(state.drawerOpen, state.narrow ? 640 : 1024);
  const action = resolveStudioEscape({
    hasModal: false,
    menuOpen: state.menuOpen,
    drawerOpen: state.drawerOpen,
    fullscreenDrawer,
    inDrawer: target === 'drawer',
    inEditor: target === 'editor',
    showMarkdownEditor: panes.showMarkdownEditor,
    slashOpen: state.slashOpen,
    outlineOpen: state.outlineOpen,
    searchOpen: state.searchOpen,
    hasAiSession: state.aiSession !== 'none',
    bubbleVisible: effectiveBubbleVisible(state),
    immersive: state.immersive,
  });
  switch (action) {
    case 'close-menu':
      return { ...state, menuOpen: false };
    case 'close-drawer':
      return { ...state, drawerOpen: false };
    case 'close-slash':
      return { ...state, slashOpen: false };
    case 'close-outline':
      return { ...state, outlineOpen: false };
    case 'close-search':
      return { ...state, searchOpen: false };
    case 'cancel-ai':
      return { ...state, aiSession: 'none' };
    case 'clear-bubble':
      return { ...state, bubbleVisible: false };
    case 'exit-immersive':
      return { ...dismissTransient(state, { keepSearch: state.view !== 'preview' }), immersive: null };
    case 'none':
      return state;
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

function isModalEvent(event: StudioSurfaceEvent): event is StudioModalEvent {
  return (
    event.type === 'OPEN_PARENT_MODAL' ||
    event.type === 'CLOSE_PARENT_MODAL' ||
    event.type === 'OPEN_CHILD_MODAL' ||
    event.type === 'CLOSE_CHILD_MODAL'
  );
}

function isOverlayEvent(event: StudioSurfaceEvent): event is StudioOverlayEvent {
  return (
    event.type === 'TOGGLE_MENU' ||
    event.type === 'TOGGLE_DRAWER' ||
    event.type === 'OPEN_SLASH' ||
    event.type === 'TOGGLE_OUTLINE' ||
    event.type === 'OPEN_SEARCH' ||
    event.type === 'SHOW_BUBBLE' ||
    event.type === 'SCROLL_EDITOR'
  );
}

function isAiEvent(event: StudioSurfaceEvent): event is StudioAiEvent {
  return (
    event.type === 'START_AI' || event.type === 'AI_READY' || event.type === 'AI_ERROR' || event.type === 'CANCEL_AI'
  );
}

function isViewOrWorkbenchEvent(event: StudioSurfaceEvent): event is StudioViewWorkbenchEvent {
  return (
    event.type === 'SET_VIEW' ||
    event.type === 'EXTERNAL_VIEW_CHANGE' ||
    event.type === 'RESIZE' ||
    event.type === 'OPEN_CSS_WORKBENCH' ||
    event.type === 'CLOSE_CSS_WORKBENCH'
  );
}

function stepModalEvent(state: StudioSurfaceState, event: StudioModalEvent): StudioSurfaceState {
  switch (event.type) {
    case 'OPEN_PARENT_MODAL': {
      const allowedInImmersive = event.modal === 'skills' && state.immersive === 'write';
      if (hasSurfaceModal(state) || (state.immersive && !allowedInImmersive)) return state;
      return { ...dismissTransient(state, { keepSearch: true, keepDrawer: true }), parentModal: event.modal };
    }
    case 'CLOSE_PARENT_MODAL':
      return state.childModal !== 'none' ? state : { ...state, parentModal: 'none' };
    case 'OPEN_CHILD_MODAL':
      return { ...state, childModal: event.modal, bubbleVisible: false };
    case 'CLOSE_CHILD_MODAL':
      return { ...state, childModal: 'none' };
    default: {
      const _exhaustive: never = event;
      return _exhaustive;
    }
  }
}

function stepOverlayEvent(state: StudioSurfaceState, event: StudioOverlayEvent): StudioSurfaceState {
  const panes = computePaneVisibility(state.immersive, state.view, state.cssWorkbenchOpen);
  switch (event.type) {
    case 'TOGGLE_MENU':
      if (state.immersive || hasSurfaceModal(state)) return state;
      return state.menuOpen
        ? { ...state, menuOpen: false }
        : { ...dismissTransient(state, { keepSearch: true, keepDrawer: true, keepMenu: true }), menuOpen: true };
    case 'TOGGLE_DRAWER':
      if (state.immersive || hasSurfaceModal(state)) return state;
      return { ...dismissTransient(state, { keepSearch: true, keepDrawer: true }), drawerOpen: !state.drawerOpen };
    case 'OPEN_SLASH':
      if (
        !canOpenSlashMenu({
          showMarkdownEditor: panes.showMarkdownEditor,
          hasModal: hasSurfaceModal(state),
          hasAiSession: state.aiSession !== 'none',
          fullscreenDrawer: isFullscreenDrawer(state.drawerOpen, state.narrow ? 640 : 1024),
        })
      )
        return state;
      return { ...state, slashOpen: true, outlineOpen: false };
    case 'TOGGLE_OUTLINE':
      if (!panes.showMarkdownEditor || hasSurfaceModal(state)) return state;
      return { ...state, outlineOpen: !state.outlineOpen, slashOpen: false, bubbleVisible: false };
    case 'OPEN_SEARCH':
      if (!panes.showMarkdownEditor || hasSurfaceModal(state)) return state;
      return { ...state, searchOpen: true, outlineOpen: false, bubbleVisible: false };
    case 'SHOW_BUBBLE':
      if (!panes.showMarkdownEditor || hasSurfaceModal(state) || state.aiSession !== 'none') return state;
      return { ...state, bubbleVisible: true };
    case 'SCROLL_EDITOR':
      return { ...state, slashOpen: false, bubbleVisible: false };
    default: {
      const _exhaustive: never = event;
      return _exhaustive;
    }
  }
}

function stepAiEvent(state: StudioSurfaceState, event: StudioAiEvent): StudioSurfaceState {
  const panes = computePaneVisibility(state.immersive, state.view, state.cssWorkbenchOpen);
  switch (event.type) {
    case 'START_AI':
      if (!panes.showMarkdownEditor || hasSurfaceModal(state)) return state;
      return { ...state, aiSession: 'streaming', slashOpen: false, bubbleVisible: false };
    case 'AI_READY':
      return state.aiSession === 'streaming' ? { ...state, aiSession: 'ready' } : state;
    case 'AI_ERROR':
      return state.aiSession === 'streaming' ? { ...state, aiSession: 'error' } : state;
    case 'CANCEL_AI':
      return { ...state, aiSession: 'none' };
    default: {
      const _exhaustive: never = event;
      return _exhaustive;
    }
  }
}

function stepViewOrWorkbenchEvent(state: StudioSurfaceState, event: StudioViewWorkbenchEvent): StudioSurfaceState {
  switch (event.type) {
    case 'SET_VIEW': {
      if (state.immersive || hasSurfaceModal(state)) return state;
      const width = state.narrow ? 640 : 1024;
      const keepWorkbench = shouldKeepCssWorkbenchOnViewChange(state.cssWorkbenchOpen, width, event.view);
      return {
        ...dismissTransient(state, {
          keepSearch: event.view !== 'preview',
          keepDrawer: shouldKeepDrawerOnNavigation(width),
        }),
        view: event.view,
        cssWorkbenchOpen: keepWorkbench ? state.cssWorkbenchOpen : false,
      };
    }
    case 'EXTERNAL_VIEW_CHANGE': {
      const width = state.narrow ? 640 : 1024;
      const keepWorkbench = shouldKeepCssWorkbenchOnViewChange(state.cssWorkbenchOpen, width, event.view);
      return {
        ...dismissTransient(state, {
          keepSearch: event.view !== 'preview' && state.immersive !== 'preview',
          keepDrawer: state.immersive ? false : shouldKeepDrawerOnNavigation(width),
          keepMenu: !state.immersive && state.menuOpen,
        }),
        view: event.view,
        cssWorkbenchOpen: keepWorkbench ? state.cssWorkbenchOpen : false,
      };
    }
    case 'RESIZE': {
      const width = event.narrow ? 640 : 1024;
      const restoreSplit = shouldRestoreSplitOnResize(state.cssWorkbenchOpen, state.view, width);
      return {
        ...state,
        narrow: event.narrow,
        slashOpen: false,
        outlineOpen: false,
        bubbleVisible: false,
        view: restoreSplit ? 'split' : state.view,
      };
    }
    case 'OPEN_CSS_WORKBENCH': {
      if (state.immersive || hasSurfaceModal(state)) return state;
      return { ...dismissTransient(state), view: 'split', cssWorkbenchOpen: true, aiSession: 'none' };
    }
    case 'CLOSE_CSS_WORKBENCH':
      return { ...state, cssWorkbenchOpen: false };
    default: {
      const _exhaustive: never = event;
      return _exhaustive;
    }
  }
}

function stepCoreSurfaceEvent(state: StudioSurfaceState, event: StudioCoreSurfaceEvent): StudioSurfaceState {
  switch (event.type) {
    case 'ENTER_IMMERSIVE': {
      if (hasSurfaceModal(state)) return state;
      const mode: 'write' | 'preview' = state.view === 'preview' ? 'preview' : 'write';
      return { ...dismissTransient(state), cssWorkbenchOpen: false, immersive: mode };
    }
    case 'SWITCH_IMMERSIVE':
      if (!state.immersive || hasSurfaceModal(state)) return state;
      return { ...dismissTransient(state), immersive: event.mode };
    case 'EXIT_IMMERSIVE':
      if (!state.immersive || hasSurfaceModal(state)) return state;
      return { ...dismissTransient(state, { keepSearch: state.view !== 'preview' }), immersive: null };
    case 'RESET_EDITOR':
    case 'REPLACE_DOCUMENT':
      return {
        ...dismissTransient(state, { keepDrawer: shouldKeepDrawerOnNavigation(state.narrow ? 640 : 1024) }),
        cssWorkbenchOpen: false,
        aiSession: 'none',
      };
    case 'ESCAPE':
      return applyEscape(state, event.target);
    default: {
      const _exhaustive: never = event;
      return _exhaustive;
    }
  }
}

export function stepStudioSurface(state: StudioSurfaceState, event: StudioSurfaceEvent): StudioSurfaceState {
  if (isModalEvent(event)) return stepModalEvent(state, event);
  if (isOverlayEvent(event)) return stepOverlayEvent(state, event);
  if (isAiEvent(event)) return stepAiEvent(state, event);
  if (isViewOrWorkbenchEvent(event)) return stepViewOrWorkbenchEvent(state, event);
  return stepCoreSurfaceEvent(state, event);
}

const STUDIO_INVARIANTS: ReadonlyArray<readonly [string, (state: StudioSurfaceState) => boolean]> = [
  [
    'editor and CSS workbench cannot be visible simultaneously',
    (s) => {
      const p = computePaneVisibility(s.immersive, s.view, s.cssWorkbenchOpen);
      return p.showMarkdownEditor && p.showCssWorkbench;
    },
  ],
  [
    'CSS workbench draft is active while invisible outside narrow mobile preview',
    (s) => {
      if (!s.cssWorkbenchOpen) return false;
      const p = computePaneVisibility(s.immersive, s.view, s.cssWorkbenchOpen);
      const allowedHidden = s.narrow && s.view === 'preview' && s.immersive === null;
      return !p.showCssWorkbench && !allowedHidden;
    },
  ],
  [
    'CSS workbench requires split view (live preview) whenever container is wide',
    (s) => s.cssWorkbenchOpen && !s.narrow && s.view !== 'split',
  ],
  [
    'CSS workbench cannot coexist with an active AI writing session',
    (s) => s.cssWorkbenchOpen && s.aiSession !== 'none',
  ],
  [
    'parent and child modals cannot both be open simultaneously',
    (s) => isParentModalOpen(s.parentModal !== 'none', s.childModal !== 'none') && s.childModal !== 'none',
  ],
  [
    'selection bubble must not coexist with modals, AI sessions, outline, slash menu, header menu, or fullscreen drawer',
    (s) =>
      (hasSurfaceModal(s) ||
        s.aiSession !== 'none' ||
        s.outlineOpen ||
        s.slashOpen ||
        s.menuOpen ||
        isFullscreenDrawer(s.drawerOpen, s.narrow ? 640 : 1024)) &&
      effectiveBubbleVisible(s),
  ],
  [
    'immersive mode must not coexist with CSS workbench, settings drawer, or header menu',
    (s) => s.immersive !== null && (s.cssWorkbenchOpen || s.drawerOpen || s.menuOpen),
  ],
  [
    'editor-scoped overlays (slash, outline, search) must be closed when editor is hidden',
    (s) => {
      const p = computePaneVisibility(s.immersive, s.view, s.cssWorkbenchOpen);
      return !p.showMarkdownEditor && (s.slashOpen || s.outlineOpen || s.searchOpen);
    },
  ],
];

export function checkStudioSurfaceInvariants(state: StudioSurfaceState): string[] {
  return STUDIO_INVARIANTS.filter(([, violated]) => violated(state)).map(([message]) => message);
}
