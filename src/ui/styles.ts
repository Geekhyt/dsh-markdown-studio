import { DARK_STAGE_DEFAULT, DARK_STAGE_PAPER } from '../theme-system/color';

/**
 * Single source of truth for strictly monotonic overlay stacking order.
 * Verified by `test/architecture.test.ts` (no raw numeric `z-index` allowed in CHROME_CSS).
 */
export const Z_LAYERS = {
  toolbarFade: 2,
  drawerDocked: 20,
  outline: 30,
  slash: 31,
  selectionBubble: 32,
  drawerOverlay: 40,
  immersiveDock: 55,
  modalScrim: 70,
  menuScrim: 74,
  menu: 75,
  toast: 85,
  tooltip: 90,
} as const;

/* View-only CSS for the Markdown Studio panel — aligned with DeepSeek Harness (--dsw-* / --dsh-* / --ds-*). */
export const CHROME_CSS: string = `:root, body, .mdstudio-root {
  --mdstudio-ui-font-ui: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif);
  --mdstudio-ui-font-code: var(--ds-font-family-code, "JetBrains Mono", "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace);
  --mdstudio-ui-bg-base: var(--dsw-alias-bg-base, #ffffff);
  --mdstudio-ui-bg-1: var(--dsw-alias-bg-layer-1, #f9fafb);
  --mdstudio-ui-bg-2: var(--dsw-alias-bg-layer-2, #f2f4f7);
  --mdstudio-ui-bg-3: var(--dsw-alias-bg-layer-3, #ffffff);
  --mdstudio-ui-modal-bg: var(--dsw-alias-bg-layer-2, #ffffff);
  --mdstudio-ui-card-bg: var(--dsw-alias-card-fill, #ffffff);
  --mdstudio-ui-module: var(--dsw-alias-bg-module-platform, rgba(15, 17, 21, 0.045));
  --mdstudio-ui-doc-preview: var(--dsw-alias-bg-document-preview, var(--mdstudio-ui-module));
  --mdstudio-ui-selection: var(--dsw-alias-bg-document-selection, color-mix(in srgb, var(--mdstudio-ui-fg-1) 15%, transparent));
  --mdstudio-ui-sidebar: var(--dsw-specific-sidebar-fill, #f8f9fb);
  --mdstudio-ui-menu: var(--dsw-specific-menu, var(--dsw-alias-bg-overlay, #ffffff));
  --mdstudio-ui-seg-track: var(--dsw-alias-interactive-bg-hover, rgba(15, 17, 21, 0.055));
  --mdstudio-ui-seg-thumb: var(--dsw-alias-bg-layer-1, #ffffff);
  --mdstudio-ui-fg-1: var(--dsw-alias-label-primary, #0f1115);
  --mdstudio-ui-fg-2: var(--dsw-alias-label-secondary, #525866);
  --mdstudio-ui-fg-3: var(--dsw-alias-label-tertiary, #59606e);
  --mdstudio-ui-brand: var(--dsw-alias-brand-primary, #0f1115);
  --mdstudio-ui-border-selected: var(--dsw-alias-border-selected, var(--mdstudio-ui-brand));
  --mdstudio-ui-btn-primary: var(--dsw-alias-button-primary-fill, #0f1115);
  --mdstudio-ui-btn-primary-hover: var(--dsw-alias-button-primary-hover, #262a33);
  --mdstudio-ui-btn-primary-fg: var(--dsw-alias-label-primary-foreground, #ffffff);
  --mdstudio-ui-contrast-bg: var(--dsw-alias-button-contrast-fill, #181a1f);
  --mdstudio-ui-contrast-fg: var(--dsw-alias-label-primary-inverted, #ffffff);
  --mdstudio-ui-toast-bg: var(--dsw-alias-toast-bg, #181a1f);
  --mdstudio-ui-toast-fg: var(--dsw-alias-toast-label, #ffffff);
  --mdstudio-ui-toast-success: #86efac;
  --mdstudio-ui-toast-info: #679efe;
  --mdstudio-ui-toast-error: #fca5a5;
  --mdstudio-ui-tooltip-bg: var(--dsw-alias-tooltip-bg, #181a1f);
  --mdstudio-ui-tooltip-fg: var(--dsw-alias-tooltip-label, #ffffff);
  --mdstudio-ui-info: var(--dsw-alias-state-business-primary, #1d5bd6);
  --mdstudio-ui-success: var(--dsw-alias-state-success-primary, #166534);
  --mdstudio-ui-warn: var(--dsw-alias-state-warn-primary, #9a3412);
  --mdstudio-ui-error: var(--dsw-alias-state-error-primary, #c81e1e);
  --mdstudio-ui-danger-fill: var(--dsw-alias-button-danger-fill, #c81e1e);
  --mdstudio-ui-hover: var(--dsw-alias-interactive-bg-hover, rgba(15, 17, 21, 0.055));
  --mdstudio-ui-active: var(--dsw-alias-interactive-bg-active, rgba(15, 17, 21, 0.09));
  --mdstudio-ui-danger-hover: var(--dsw-alias-interactive-bg-hover-danger, rgba(200, 30, 30, 0.08));
  --mdstudio-ui-border-2: var(--dsw-alias-border-l2, rgba(15, 17, 21, 0.12));
  --mdstudio-ui-border-3: var(--dsw-alias-border-l3, rgba(15, 17, 21, 0.08));
  --mdstudio-ui-border-4: var(--dsw-alias-border-l4, rgba(15, 17, 21, 0.16));
  --mdstudio-ui-switch-off: rgba(15, 17, 21, 0.45);
  --mdstudio-ui-switch-thumb: var(--dsw-alias-switch-thumb, #ffffff);
  --mdstudio-ui-mask: var(--dsw-alias-bg-mask-1, rgba(15, 17, 21, 0.42));
  --mdstudio-ui-radius-xs: var(--dsw-radius-xs, 4px);
  --mdstudio-ui-radius-sm: var(--dsw-radius-sm, 8px);
  --mdstudio-ui-radius-md: var(--dsw-radius-md, 12px);
  --mdstudio-ui-radius-lg: var(--dsw-radius-lg, 16px);
  --mdstudio-ui-radius-xl: var(--dsw-radius-xl, 20px);
  --mdstudio-ui-radius-panel: var(--dsw-radius-panel, 28px);
  --mdstudio-ui-shadow-panel: var(--dsw-elevation-panel, 0 0 0 0.5px rgba(15, 17, 21, 0.08), 0 8px 24px -10px rgba(15, 17, 21, 0.18));
  --mdstudio-ui-shadow-prominent: var(--dsw-elevation-prominent, 0 0 0 0.5px rgba(15, 17, 21, 0.1), 0 18px 42px -14px rgba(15, 17, 21, 0.28));
  --mdstudio-ui-shadow-soft: var(--dsw-elevation-soft, 0 1px 2px rgba(15, 17, 21, 0.08));
  --mdstudio-ui-ease: var(--ds-ease-in-out, cubic-bezier(0.4, 0, 0.2, 1));
  --mdstudio-ui-dur-fast: var(--ds-transition-duration-fast, 100ms);
  --mdstudio-ui-dur: var(--ds-transition-duration, 180ms);
  --mdstudio-ui-tr: var(--mdstudio-ui-dur-fast) var(--mdstudio-ui-ease);
  --mdstudio-ui-blur: var(--dsw-menu-backdrop-filter, var(--dsw-mask-blur, blur(20px)));
  --mdstudio-ui-diff-del-bg: color-mix(in srgb, #e5484d 8.5%, var(--mdstudio-ui-bg-base));
  --mdstudio-ui-diff-del-bar: #e5484d;
  --mdstudio-ui-diff-add-bg: color-mix(in srgb, #30a46c 9.5%, var(--mdstudio-ui-bg-base));
  --mdstudio-ui-diff-add-bar: #30a46c;
  --mdstudio-toolbar-h: 40px;
}
.mdstudio-root {
  position: relative; container-type: inline-size; container-name: mdstudio; display: flex; flex-direction: column; height: 100%; min-height: 0; overflow: hidden;
  background: var(--mdstudio-ui-bg-base); color: var(--mdstudio-ui-fg-1); font-family: var(--mdstudio-ui-font-ui);
  color-scheme: light; -webkit-font-smoothing: antialiased;
}
body[data-ds-dark-theme], body[data-ds-dark-theme] .mdstudio-root {
  --mdstudio-ui-bg-base: var(--dsw-alias-bg-base, #141518);
  --mdstudio-ui-bg-1: var(--dsw-alias-bg-layer-1, #1c1e24);
  --mdstudio-ui-bg-2: var(--dsw-alias-bg-layer-2, #23262e);
  --mdstudio-ui-bg-3: var(--dsw-alias-bg-layer-3, #2a2e37);
  --mdstudio-ui-modal-bg: var(--dsw-alias-bg-layer-2, #23262e);
  --mdstudio-ui-card-bg: var(--dsw-alias-card-fill, #1c1e24);
  --mdstudio-ui-module: var(--dsw-alias-bg-module-platform, rgba(255, 255, 255, 0.06));
  --mdstudio-ui-doc-preview: var(--dsw-alias-bg-document-preview, var(--mdstudio-ui-module));
  --mdstudio-ui-selection: var(--dsw-alias-bg-document-selection, color-mix(in srgb, var(--mdstudio-ui-fg-1) 16%, transparent));
  --mdstudio-ui-sidebar: var(--dsw-specific-sidebar-fill, #181a1f);
  --mdstudio-ui-menu: var(--dsw-specific-menu, var(--dsw-alias-bg-overlay, #20232a));
  --mdstudio-ui-seg-track: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.065));
  --mdstudio-ui-seg-thumb: var(--dsw-alias-bg-layer-3, #2a2e37);
  --mdstudio-ui-fg-1: var(--dsw-alias-label-primary, #f3f4f6);
  --mdstudio-ui-fg-2: var(--dsw-alias-label-secondary, #a6adbb);
  --mdstudio-ui-fg-3: var(--dsw-alias-label-tertiary, #9098a8);
  --mdstudio-ui-brand: var(--dsw-alias-brand-primary, #f9fafb);
  --mdstudio-ui-border-selected: var(--dsw-alias-border-selected, var(--mdstudio-ui-brand));
  --mdstudio-ui-btn-primary: var(--dsw-alias-button-primary-fill, #f3f4f6);
  --mdstudio-ui-btn-primary-hover: var(--dsw-alias-button-primary-hover, #ffffff);
  --mdstudio-ui-btn-primary-fg: var(--dsw-alias-label-primary-foreground, #0f1115);
  --mdstudio-ui-contrast-bg: var(--dsw-alias-button-contrast-fill, #f3f4f6);
  --mdstudio-ui-contrast-fg: var(--dsw-alias-label-primary-inverted, #0f1115);
  --mdstudio-ui-toast-bg: var(--dsw-alias-toast-bg, #2b2d33);
  --mdstudio-ui-toast-fg: var(--dsw-alias-toast-label, #f3f4f6);
  --mdstudio-ui-tooltip-bg: var(--dsw-alias-tooltip-bg, #43454a);
  --mdstudio-ui-diff-del-bg: color-mix(in srgb, #f85149 15%, var(--mdstudio-ui-bg-base));
  --mdstudio-ui-diff-del-bar: #f85149;
  --mdstudio-ui-diff-add-bg: color-mix(in srgb, #3fb950 16%, var(--mdstudio-ui-bg-base));
  --mdstudio-ui-diff-add-bar: #3fb950;
  --mdstudio-ui-tooltip-fg: var(--dsw-alias-tooltip-label, #f3f4f6);
  --mdstudio-ui-info: var(--dsw-alias-state-business-primary, #679efe);
  --mdstudio-ui-success: var(--dsw-alias-state-success-primary, #86efac);
  --mdstudio-ui-warn: var(--dsw-alias-state-warn-primary, #fcd34d);
  --mdstudio-ui-error: var(--dsw-alias-state-error-primary, #fca5a5);
  --mdstudio-ui-danger-fill: var(--dsw-alias-button-danger-fill, #dc2626);
  --mdstudio-ui-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.065));
  --mdstudio-ui-active: var(--dsw-alias-interactive-bg-active, rgba(255, 255, 255, 0.11));
  --mdstudio-ui-danger-hover: var(--dsw-alias-interactive-bg-hover-danger, rgba(248, 113, 113, 0.14));
  --mdstudio-ui-border-2: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.12));
  --mdstudio-ui-border-3: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.08));
  --mdstudio-ui-border-4: var(--dsw-alias-border-l4, rgba(255, 255, 255, 0.18));
  --mdstudio-ui-switch-off: rgba(255, 255, 255, 0.38);
  --mdstudio-ui-switch-thumb: var(--dsw-alias-switch-thumb, #f3f4f6);
  --mdstudio-ui-mask: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, 0.6));
  --mdstudio-ui-shadow-panel: var(--dsw-elevation-panel, 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 10px 28px -12px rgba(0, 0, 0, 0.55));
  --mdstudio-ui-shadow-prominent: var(--dsw-elevation-prominent, 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 22px 48px -14px rgba(0, 0, 0, 0.7));
  --mdstudio-ui-shadow-soft: var(--dsw-elevation-soft, 0 1px 2px rgba(0, 0, 0, 0.35));
}
body[data-ds-dark-theme] .mdstudio-root, body[data-ds-dark-theme] .mdstudio-modal, body[data-ds-dark-theme] .mdstudio-menu { color-scheme: dark; }
.mdstudio-root *, .mdstudio-root *::before, .mdstudio-root *::after, .mdstudio-modal-scrim, .mdstudio-modal *, .mdstudio-modal *::before, .mdstudio-modal *::after, .mdstudio-menu, .mdstudio-menu *, .mdstudio-toast, .mdstudio-toast *, .mdstudio-tooltip { box-sizing: border-box; }
.mdstudio-root button, .mdstudio-modal button, .mdstudio-menu button { font-family: inherit; }
.mdstudio-menu, .mdstudio-slash, .mdstudio-outline, .mdstudio-modal, .mdstudio-drawer-body {
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}
.mdstudio-pill, .mdstudio-tag, .mdstudio-switch, .mdstudio-switch-thumb, .mdstudio-state-dot, .mdstudio-preset, .mdstudio-code-swatch-dot, .mdstudio-editor-stats-dot, .mdstudio-toast, .mdstudio-spinner, .mdstudio-capsule-track, .mdstudio-capsule-seg, .mdstudio-capsule-step, .mdstudio-immersive-dock, .mdstudio-immersive-mode, .mdstudio-immersive-exit, .mdstudio-conflict {
  corner-shape: round;
}
.mdstudio-root button:focus-visible, .mdstudio-modal button:focus-visible, .mdstudio-root input[type="checkbox"]:focus-visible, .mdstudio-modal input[type="checkbox"]:focus-visible, .mdstudio-root input[type="color"]:focus-visible {
  outline: 2px solid var(--mdstudio-ui-brand); outline-offset: 2px;
}
.mdstudio-drawer-body:focus-visible, .mdstudio-drawer-tab:focus-visible, .mdstudio-custom-chip:focus-visible, .mdstudio-skill-item:focus-visible, .mdstudio-workspace-root:focus-visible { outline: 2px solid var(--mdstudio-ui-brand); outline-offset: -2px; }
.mdstudio-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; height: 28px; padding: 0 10px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: var(--mdstudio-ui-radius-sm); background: transparent; color: var(--mdstudio-ui-fg-1); font-size: 12px; font-weight: 500; line-height: 18px; cursor: pointer; white-space: nowrap; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), border-color var(--mdstudio-ui-tr); }
.mdstudio-btn:hover:not(:disabled) { background: var(--mdstudio-ui-hover); border-color: var(--mdstudio-ui-border-2); color: var(--mdstudio-ui-fg-1); }
.mdstudio-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.mdstudio-btn.is-active { background: var(--mdstudio-ui-active); color: var(--mdstudio-ui-fg-1); }
.mdstudio-btn.is-primary { height: 28px; padding: 0 12px; border-radius: var(--mdstudio-ui-radius-sm); border-color: transparent; background: var(--mdstudio-ui-btn-primary); color: var(--mdstudio-ui-btn-primary-fg); font-weight: 500; box-shadow: var(--mdstudio-ui-shadow-soft); }
.mdstudio-btn.is-primary:hover:not(:disabled) { background: var(--mdstudio-ui-btn-primary-hover); color: var(--mdstudio-ui-btn-primary-fg); }
.mdstudio-btn kbd { font-family: inherit; font-size: 10px; font-weight: 600; border: 0.5px solid currentColor; border-radius: var(--mdstudio-ui-radius-xs); padding: 0 3px; line-height: 14px; opacity: 0.72; }
.mdstudio-dsh-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; border: 0.5px solid transparent; background: transparent; color: var(--mdstudio-ui-fg-1); font-size: 14px; font-weight: 500; line-height: 22px; cursor: pointer; white-space: nowrap; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), border-color var(--mdstudio-ui-tr); }
.mdstudio-dsh-btn.is-md { height: 36px; padding: 0 14px; border-radius: var(--mdstudio-ui-radius-md); font-size: 14px; }
.mdstudio-dsh-btn.is-sm { height: 28px; padding: 0 10px; border-radius: var(--mdstudio-ui-radius-sm); font-size: 12px; line-height: 18px; }
.mdstudio-dsh-btn.is-primary { background: var(--mdstudio-ui-btn-primary); color: var(--mdstudio-ui-btn-primary-fg); border-color: transparent; box-shadow: none; }
.mdstudio-dsh-btn.is-primary:hover:not(:disabled) { background: var(--mdstudio-ui-btn-primary-hover); color: var(--mdstudio-ui-btn-primary-fg); }
.mdstudio-dsh-btn.is-outline { border-color: transparent; background: transparent; color: var(--mdstudio-ui-fg-1); box-shadow: inset 0 0 0 0.5px var(--mdstudio-ui-border-3); }
.mdstudio-dsh-btn.is-outline:hover:not(:disabled) { background: var(--mdstudio-ui-hover); box-shadow: inset 0 0 0 0.5px var(--mdstudio-ui-border-2); }
.mdstudio-dsh-btn.is-ghost { border-color: transparent; background: transparent; color: var(--mdstudio-ui-fg-2); box-shadow: none; }
.mdstudio-dsh-btn.is-ghost:hover:not(:disabled) { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-dsh-btn.is-toolbar { height: 28px; padding: 0 10px; border-radius: var(--mdstudio-ui-radius-sm); background: var(--mdstudio-ui-module); color: var(--mdstudio-ui-fg-2); font-size: 12px; }
.mdstudio-dsh-btn.is-toolbar:hover:not(:disabled) { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-dsh-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.mdstudio-dsh-btn-icon { display: inline-flex; width: 16px; height: 16px; align-items: center; justify-content: center; flex: none; }
.mdstudio-dsh-btn.is-danger, .mdstudio-modal button.is-danger { color: var(--mdstudio-ui-error); }
.mdstudio-dsh-btn.is-danger:hover:not(:disabled), .mdstudio-modal button.is-danger:hover:not(:disabled) { background: var(--mdstudio-ui-danger-hover); color: var(--mdstudio-ui-error); }
.mdstudio-dsh-btn.is-danger-fill, .mdstudio-modal .is-danger-fill { background: var(--mdstudio-ui-danger-fill); color: #ffffff; border-color: transparent; box-shadow: none; }
.mdstudio-dsh-btn.is-danger-fill:hover:not(:disabled), .mdstudio-modal .is-danger-fill:hover:not(:disabled) { filter: brightness(1.06); background: var(--mdstudio-ui-danger-fill); color: #ffffff; }
.mdstudio-checkbox { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; line-height: 20px; color: var(--mdstudio-ui-fg-1); cursor: pointer; white-space: nowrap; }
.mdstudio-checkbox input { flex: 0 0 auto; width: 15px; height: 15px; margin: 0; accent-color: var(--mdstudio-ui-brand); cursor: inherit; }
.mdstudio-checkbox:has(input:disabled) { cursor: default; opacity: 0.5; }
.mdstudio-select { height: 30px; padding: 0 9px; border: 0.5px solid var(--mdstudio-ui-border-4); border-radius: var(--mdstudio-ui-radius-sm); background: var(--mdstudio-ui-bg-1); color: var(--mdstudio-ui-fg-1); font: inherit; font-size: 12px; cursor: pointer; }
.mdstudio-input { width: 100%; height: 32px; padding: 0 10px; border: 0.5px solid var(--mdstudio-ui-border-4); border-radius: var(--mdstudio-ui-radius-md); background: var(--mdstudio-ui-bg-1); color: var(--mdstudio-ui-fg-1); font-family: inherit; font-size: 13px; }
.mdstudio-input::placeholder { color: var(--mdstudio-ui-fg-3); }
.mdstudio-dsh-input-wrap { width: 100%; }
.mdstudio-input-wrap { position: relative; display: inline-flex; align-items: center; min-width: 0; }
.mdstudio-input-icon { position: absolute; left: 9px; display: inline-flex; width: 15px; height: 15px; align-items: center; justify-content: center; color: var(--mdstudio-ui-fg-3); pointer-events: none; }
.mdstudio-input-wrap > .mdstudio-input { width: 100%; height: 100%; padding-left: 29px; }
.mdstudio-pill { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 24px; padding: 0 10px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: 12px; background: var(--mdstudio-ui-module); color: var(--mdstudio-ui-fg-2); font-size: 11.5px; font-weight: 500; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr); }
.mdstudio-pill:hover { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-pill.is-active { background: var(--mdstudio-ui-btn-primary); color: var(--mdstudio-ui-btn-primary-fg); border-color: transparent; font-weight: 600; }
.mdstudio-tag { display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0 8px; border-radius: 11px; border: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-module); color: var(--mdstudio-ui-fg-2); font-size: 11px; font-weight: 500; line-height: 1; white-space: nowrap; }
.mdstudio-tag[data-mdstudio-tone="success"] { border-color: color-mix(in srgb, var(--mdstudio-ui-success) 30%, transparent); background: color-mix(in srgb, var(--mdstudio-ui-success) 10%, transparent); color: var(--mdstudio-ui-success); }
.mdstudio-tag[data-mdstudio-tone="warning"] { border-color: color-mix(in srgb, var(--mdstudio-ui-warn) 30%, transparent); background: color-mix(in srgb, var(--mdstudio-ui-warn) 10%, transparent); color: var(--mdstudio-ui-warn); }
.mdstudio-tag[data-mdstudio-tone="danger"] { border-color: color-mix(in srgb, var(--mdstudio-ui-error) 30%, transparent); background: color-mix(in srgb, var(--mdstudio-ui-error) 10%, transparent); color: var(--mdstudio-ui-error); }
.mdstudio-tag[data-mdstudio-tone="info"] { border-color: color-mix(in srgb, var(--mdstudio-ui-info) 30%, transparent); background: color-mix(in srgb, var(--mdstudio-ui-info) 10%, transparent); color: var(--mdstudio-ui-info); }
.mdstudio-state-dot { display: inline-block; flex: none; border-radius: 50%; background: var(--mdstudio-ui-fg-3); }
.mdstudio-state-dot[data-mdstudio-state="done"] { background: var(--mdstudio-ui-success); }
.mdstudio-state-dot[data-mdstudio-state="warning"], .mdstudio-state-dot[data-mdstudio-state="attention"] { background: var(--mdstudio-ui-warn); }
.mdstudio-state-dot[data-mdstudio-state="error"] { background: var(--mdstudio-ui-error); }
.mdstudio-state-dot[data-mdstudio-state="ongoing"] { background: var(--mdstudio-ui-info); }
.mdstudio-error-boundary { align-items: center; justify-content: center; padding: 24px; }
.mdstudio-error-card { width: min(420px, 100%); display: flex; flex-direction: column; gap: 10px; padding: 22px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: var(--mdstudio-ui-radius-xl); background: var(--mdstudio-ui-modal-bg); box-shadow: var(--mdstudio-ui-shadow-panel); }
.mdstudio-error-card p { margin: 0; color: var(--mdstudio-ui-fg-2); font-size: 12.5px; line-height: 1.65; }
.mdstudio-error-actions { display: flex; gap: 8px; margin-top: 6px; }
.mdstudio-header { flex: none; display: flex; align-items: center; gap: 10px; height: 52px; min-width: 0; padding: 0 14px 0 max(14px, var(--dsh-frame-leading-clearance, 0px), var(--mdstudio-host-inset, 0px)); border-bottom: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-bg-base); -webkit-app-region: drag; app-region: drag; user-select: none; }
.mdstudio-header button, .mdstudio-header input, .mdstudio-header .mdstudio-menu, .mdstudio-header .mdstudio-menu-wrap { -webkit-app-region: no-drag; app-region: no-drag; }
.mdstudio-header .mdstudio-header-main, .mdstudio-header .mdstudio-brand, .mdstudio-header .mdstudio-brand-badge, .mdstudio-header .mdstudio-brand-name, .mdstudio-header .mdstudio-header-divider, .mdstudio-header .mdstudio-file-name { -webkit-app-region: drag; app-region: drag; }
.mdstudio-header-main { display: flex; align-items: center; gap: 8px; flex: 1 1 auto; min-width: 0; pointer-events: none; }
.mdstudio-header-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.mdstudio-header-actions .mdstudio-header-divider { margin: 0 2px; }
.mdstudio-brand { display: flex; align-items: center; gap: 8px; flex: none; position: relative; }
.mdstudio-brand-badge, .mdstudio-brand-name { pointer-events: none; }
.mdstudio-brand-badge { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; flex: none; }
.mdstudio-brand-badge svg { display: block; width: 24px; height: 24px; }
.mdstudio-brand-name { font-size: 13px; font-weight: 600; letter-spacing: -0.01em; color: var(--mdstudio-ui-fg-1); white-space: nowrap; }
.mdstudio-header-divider { width: 0.5px; height: 18px; background: var(--mdstudio-ui-border-2); flex: none; }
.mdstudio-title-input { user-select: text; pointer-events: auto; flex: 1 1 240px; min-width: 90px; max-width: 420px; height: 30px; text-overflow: ellipsis; padding: 0 9px; border: 0.5px solid transparent; border-radius: var(--mdstudio-ui-radius-sm); background: transparent; color: var(--mdstudio-ui-fg-1); font-size: 13px; font-weight: 600; }
.mdstudio-title-input::placeholder { color: var(--mdstudio-ui-fg-2); font-weight: 500; }
.mdstudio-file-name { pointer-events: auto; flex: 0 1 auto; min-width: 0; max-width: 128px; overflow: hidden; color: var(--mdstudio-ui-fg-2); font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-spacer { flex: 1 1 auto; min-width: 0; }
.mdstudio-segmented { display: inline-flex; flex: none; align-items: center; gap: 2px; padding: 2px; border-radius: 10px; background: var(--mdstudio-ui-seg-track); }
.mdstudio-header .mdstudio-mobile-view { display: none; }
.mdstudio-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: var(--mdstudio-ui-radius-sm); background: transparent; color: var(--mdstudio-ui-fg-2); cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), box-shadow var(--mdstudio-ui-tr); }
.mdstudio-icon-btn:hover { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-icon-btn.is-active { background: var(--mdstudio-ui-active); color: var(--mdstudio-ui-fg-1); }
.mdstudio-segmented .mdstudio-icon-btn.is-active { background: var(--mdstudio-ui-seg-thumb); color: var(--mdstudio-ui-fg-1); box-shadow: var(--mdstudio-ui-shadow-soft); }
.mdstudio-header .mdstudio-copy-btn { margin-left: 4px; height: 30px; padding: 0 12px; border-radius: var(--mdstudio-ui-radius-sm); font-size: 12px; font-weight: 600; gap: 6px; background: var(--mdstudio-ui-btn-primary); color: var(--mdstudio-ui-btn-primary-fg); border: 0; box-shadow: var(--mdstudio-ui-shadow-soft); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; white-space: nowrap; transition: background-color var(--mdstudio-ui-tr); }
.mdstudio-header .mdstudio-copy-btn:hover { background: var(--mdstudio-ui-btn-primary-hover); color: var(--mdstudio-ui-btn-primary-fg); }
.mdstudio-copy-label { line-height: 1; }
.mdstudio-copy-icon { width: 16px; height: 16px; flex: none; display: inline-grid; place-items: center; }
.mdstudio-copy-glyph, .mdstudio-copy-icon .mdstudio-spinner { grid-area: 1 / 1; }
.mdstudio-copy-glyph { display: inline-flex; opacity: 1; transition: opacity var(--mdstudio-ui-tr); }
.mdstudio-spinner { width: 13px; height: 13px; border: 1.6px solid currentColor; border-right-color: transparent; border-radius: 50%; opacity: 0; transition: opacity var(--mdstudio-ui-tr); animation: none; }
.mdstudio-copy-icon.is-busy .mdstudio-copy-glyph { opacity: 0; }
.mdstudio-copy-icon.is-busy .mdstudio-spinner { opacity: 1; animation: mdstudio-spin .7s linear infinite; }
@keyframes mdstudio-spin { to { transform: rotate(360deg); } }
.mdstudio-body { position: relative; flex: 1; display: flex; min-height: 0; }
.mdstudio-root[data-mdstudio-immersive] .mdstudio-header, .mdstudio-root[data-mdstudio-immersive] .mdstudio-drawer { display: none; }
.mdstudio-root[data-mdstudio-immersive] .mdstudio-body { height: 100%; }
.mdstudio-root[data-mdstudio-immersive] .mdstudio-pane { flex: 1; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-toolbar, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-preview-pane { display: none; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-editor-pane { width: 100%; border-right: 0; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-codemirror .cm-gutters { display: none; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-codemirror .cm-editor { font-size: calc(var(--dsh-content-font-size, 14px) + 1px); }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-codemirror .cm-scroller { line-height: 1.9; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-codemirror .cm-content { max-width: 760px; margin: 0 auto; padding: 88px 40px 44vh; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-codemirror .cm-line span:not([class*="mdstudio-"]) { color: inherit !important; font-weight: 400 !important; font-style: normal !important; text-decoration: none !important; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-codemirror .cm-cursor, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-codemirror .cm-dropCursor { border-left: 2px solid var(--mdstudio-ui-brand); }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-editor { max-width: 760px; margin: 0 auto; padding: 88px 40px 44vh; font-size: calc(var(--dsh-content-font-size, 14px) + 1px); line-height: 1.9; }
.mdstudio-root[data-mdstudio-immersive="preview"] .mdstudio-editor-pane, .mdstudio-root[data-mdstudio-immersive="preview"] .mdstudio-preview-head { display: none; }
.mdstudio-root[data-mdstudio-immersive="preview"] .mdstudio-body .mdstudio-preview-pane { display: flex; flex: 1 1 100%; width: 100%; }
.mdstudio-root[data-mdstudio-immersive="preview"] .mdstudio-stage { padding-top: calc(max(12px, var(--dsh-frame-chrome-top, 12px)) + var(--mdstudio-immersive-dock-h, 42px)); }
.mdstudio-immersive-dock { position: absolute; z-index: ${Z_LAYERS.immersiveDock}; top: max(12px, var(--dsh-frame-chrome-top, 12px)); right: 16px; display: flex; align-items: center; gap: 3px; padding: 4px; border: 0; border-radius: 18px; opacity: 0.92; transition: opacity var(--mdstudio-ui-dur) var(--mdstudio-ui-ease); }
.mdstudio-immersive-dock::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--mdstudio-ui-menu); backdrop-filter: var(--mdstudio-ui-blur); -webkit-backdrop-filter: var(--mdstudio-ui-blur); box-shadow: var(--mdstudio-ui-shadow-prominent); pointer-events: none; }
.mdstudio-immersive-dock > :not(.mdstudio-tooltip):not([role="tooltip"]) { position: relative; }
.mdstudio-immersive-dock:hover, .mdstudio-immersive-dock:focus-within { opacity: 1; }
.mdstudio-root[data-mdstudio-immersive] > .mdstudio-host-error { flex: none; margin: calc(max(12px, var(--dsh-frame-chrome-top, 12px)) + var(--mdstudio-immersive-dock-h, 42px) + 6px) 12px 0; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-searchbar, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-file-banner { padding-left: max(10px, var(--dsh-frame-leading-clearance, 0px), var(--mdstudio-host-inset, 0px)); padding-right: calc(var(--mdstudio-immersive-dock-w, 224px) + 16px); }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-ai-banner, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-ai-fallback-stack { margin-top: calc(max(12px, var(--dsh-frame-chrome-top, 12px)) + var(--mdstudio-immersive-dock-h, 42px) + 2px); }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-file-banner ~ .mdstudio-ai-banner, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-file-banner ~ .mdstudio-ai-fallback-stack, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-ai-banner ~ .mdstudio-ai-fallback-stack { margin-top: 0; }
.mdstudio-immersive-modes { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 16px; background: var(--mdstudio-ui-seg-track); }
.mdstudio-immersive-mode, .mdstudio-immersive-exit { height: 26px; padding: 0 11px; border: 0; border-radius: 13px; background: transparent; color: var(--mdstudio-ui-fg-2); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), box-shadow var(--mdstudio-ui-tr); }
.mdstudio-immersive-mode:hover, .mdstudio-immersive-exit:hover { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-immersive-mode.is-active { background: var(--mdstudio-ui-seg-thumb); color: var(--mdstudio-ui-fg-1); font-weight: 600; box-shadow: var(--mdstudio-ui-shadow-soft); }
.mdstudio-immersive-exit { display: inline-flex; align-items: center; gap: 4px; height: 28px; border-radius: 14px; }
.mdstudio-immersive-exit .mdstudio-icon { width: 14px; height: 14px; }
.mdstudio-immersive-sep { width: 0.5px; height: 14px; margin: 0 2px; background: var(--mdstudio-ui-border-2); }
.mdstudio-pane { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.mdstudio-editor-pane { order: 1; flex: 1 1 48%; position: relative; container-type: inline-size; container-name: mdstudio-editor; background: var(--mdstudio-ui-bg-base); border-right: 0.5px solid var(--mdstudio-ui-border-3); }
.mdstudio-preview-pane { order: 2; flex: 1 1 52%; background: var(--mdstudio-ui-doc-preview); }
.mdstudio-pane.is-hidden { display: none; }
.mdstudio-toolbar { flex: none; display: flex; align-items: center; gap: 1px; height: var(--mdstudio-toolbar-h, 40px); padding: 0 8px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); overflow-x: auto; scrollbar-width: none; }
.mdstudio-toolbar::-webkit-scrollbar { display: none; }
.mdstudio-tool { display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 28px; padding: 0 5px; border: 0; border-radius: 8px; background: transparent; color: var(--mdstudio-ui-fg-2); font-size: 11.5px; font-weight: 600; cursor: pointer; flex: none; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr); }
.mdstudio-tool:hover:not(:disabled) { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-tool.is-active { background: var(--mdstudio-ui-active); color: var(--mdstudio-ui-fg-1); }
.mdstudio-tool:disabled { opacity: 0.34; cursor: default; }
.mdstudio-tool .mdstudio-icon { width: 15px; height: 15px; }
.mdstudio-tool-text { font-size: 11px; letter-spacing: .01em; }
.mdstudio-tool-sep { width: 0.5px; height: 16px; margin: 0 3px; background: var(--mdstudio-ui-border-2); flex: none; }
.mdstudio-file-banner { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 6px 10px; border-bottom: 0.5px solid color-mix(in srgb, var(--mdstudio-ui-warn) 22%, var(--mdstudio-ui-border-3)); background: color-mix(in srgb, var(--mdstudio-ui-warn) 6%, var(--mdstudio-ui-bg-base)); }
.mdstudio-conflict { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; min-height: 26px; padding: 3px 10px; border: 0.5px solid color-mix(in srgb, var(--mdstudio-ui-warn) 32%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--mdstudio-ui-warn) 10%, transparent); color: var(--mdstudio-ui-warn); font-size: 11.5px; font-weight: 600; line-height: 1.35; text-align: left; cursor: pointer; }
.mdstudio-conflict:hover { background: color-mix(in srgb, var(--mdstudio-ui-warn) 16%, transparent); }
.mdstudio-format-wrap, .mdstudio-skill-toolbar-wrap { position: relative; flex: none; }
.mdstudio-format-trigger, .mdstudio-skill-toolbar-trigger { gap: 3px; padding: 0 7px; }
.mdstudio-heading-caret { display: inline-flex; align-items: center; opacity: 0.72; }
.mdstudio-menu-text-icon { font-family: var(--mdstudio-ui-font-code); font-size: 10px; font-weight: 600; line-height: 1; letter-spacing: -0.03em; }
.mdstudio-tooltip { position: fixed; z-index: ${Z_LAYERS.tooltip}; transform: translateX(-50%); padding: 5px 9px; border-radius: var(--mdstudio-ui-radius-sm); background: var(--mdstudio-ui-tooltip-bg); color: var(--mdstudio-ui-tooltip-fg); box-shadow: var(--mdstudio-ui-shadow-panel); font-family: var(--mdstudio-ui-font-ui); font-size: 11.5px; font-weight: 500; line-height: 1.35; white-space: nowrap; pointer-events: none; }
.mdstudio-tooltip.is-side-right { transform: none; }
.mdstudio-outline-anchor { display: inline-flex; flex: none; }
.mdstudio-slash { position: absolute; z-index: ${Z_LAYERS.slash}; top: 6px; left: 10px; width: min(320px, calc(100% - 20px)); max-height: min(348px, calc(100% - 14px)); overflow: auto; padding: 4px; border: 0; border-radius: var(--mdstudio-ui-radius-lg); background: var(--mdstudio-ui-menu); backdrop-filter: var(--mdstudio-ui-blur); -webkit-backdrop-filter: var(--mdstudio-ui-blur); box-shadow: var(--mdstudio-ui-shadow-prominent); }
.mdstudio-slash-icon { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; flex: none; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: 7px; background: var(--mdstudio-ui-bg-1); color: var(--mdstudio-ui-fg-2); font-family: var(--mdstudio-ui-font-code); font-size: 10px; font-weight: 600; }
.mdstudio-slash-icon .mdstudio-icon { width: 15px; height: 15px; }
.mdstudio-slash-copy { flex: 1; min-width: 0; }
.mdstudio-slash-label { display: block; font-size: 13px; line-height: 1.35; }
.mdstudio-slash-hint { display: block; margin-top: 1px; overflow: hidden; color: var(--mdstudio-ui-fg-3); font-family: var(--mdstudio-ui-font-code); font-size: 10px; line-height: 1.35; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-slash-empty { padding: 16px 10px; color: var(--mdstudio-ui-fg-2); font-size: 12px; text-align: center; }
.mdstudio-slash-foot { margin-top: 4px; padding: 6px 10px 4px; border-top: 0.5px solid var(--mdstudio-ui-border-3); color: var(--mdstudio-ui-fg-3); font-size: 10.5px; }
.mdstudio-outline { position: absolute; z-index: ${Z_LAYERS.outline}; top: 6px; left: 10px; width: min(280px, calc(100% - 20px)); max-height: min(348px, calc(100% - 14px)); overflow: auto; padding: 4px; border: 0; border-radius: var(--mdstudio-ui-radius-lg); background: var(--mdstudio-ui-menu); backdrop-filter: var(--mdstudio-ui-blur); -webkit-backdrop-filter: var(--mdstudio-ui-blur); box-shadow: var(--mdstudio-ui-shadow-prominent); }
.mdstudio-outline-empty { margin: 0; padding: 16px 10px; color: var(--mdstudio-ui-fg-3); font-size: 12px; text-align: center; }
.mdstudio-outline-item { display: flex; align-items: center; gap: 6px; min-height: 32px; padding: 5px 8px; font-size: 12.5px; line-height: 1.4; }
.mdstudio-outline-lvl { flex: none; font-family: var(--mdstudio-ui-font-code); font-size: 10px; font-weight: 600; color: var(--mdstudio-ui-fg-3); }
.mdstudio-outline-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-searchbar { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 6px 10px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-bg-1); }
.mdstudio-searchbar .mdstudio-searchbar-field { flex: 1 1 112px; width: auto; min-width: 96px; height: 28px; }
.mdstudio-search-input { flex: 1; min-width: 0; height: 28px; padding: 0 9px; border: 0.5px solid var(--mdstudio-ui-border-4); border-radius: var(--mdstudio-ui-radius-sm); background: var(--mdstudio-ui-bg-base); color: var(--mdstudio-ui-fg-1); font-family: inherit; font-size: 12px; outline: none; }
.mdstudio-search-input::placeholder { color: var(--mdstudio-ui-fg-3); }
.mdstudio-searchbar .mdstudio-search-btn { flex: none; height: 28px; padding: 0 8px; }
.mdstudio-search-close { width: 28px; height: 28px; padding: 0; border: 0; border-radius: var(--mdstudio-ui-radius-sm); background: transparent; color: var(--mdstudio-ui-fg-2); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.mdstudio-search-close:hover { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-editor-wrap { position: relative; flex: 1; min-height: 0; display: flex; }
.mdstudio-editor { width: 100%; height: 100%; min-height: 0; resize: none; border: 0; outline: 0; background: transparent; color: var(--mdstudio-ui-fg-1); font-family: var(--mdstudio-ui-font-ui); font-size: var(--dsh-content-font-size, 14px); line-height: 1.82; letter-spacing: 0.005em; padding: 20px 24px 64px; tab-size: 2; caret-color: var(--mdstudio-ui-brand); }
.mdstudio-codemirror { width: 100%; height: 100%; min-height: 0; }
.mdstudio-codemirror .cm-editor { height: 100%; min-height: 0; outline: none; }
.mdstudio-codemirror .cm-scroller { min-height: 0; }
.mdstudio-editor:focus, .mdstudio-editor:focus-visible { outline: none; box-shadow: none; border-color: transparent; }
.mdstudio-editor::placeholder { color: var(--mdstudio-ui-fg-3); }
.mdstudio-editor::selection, .mdstudio-css::selection { background: var(--mdstudio-ui-selection); }
.mdstudio-editor-stats { flex: none; display: flex; align-items: center; justify-content: flex-start; gap: 8px; min-width: 0; min-height: 26px; padding: 4px 14px 5px; border-top: 0.5px solid var(--mdstudio-ui-border-3); color: var(--mdstudio-ui-fg-3); font-size: 11px; white-space: nowrap; overflow: hidden; pointer-events: none; }
.mdstudio-editor-stats > span:not(.mdstudio-editor-stats-dot) { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.mdstudio-editor-stats-dot { flex: none; width: 2.5px; height: 2.5px; border-radius: 50%; background: var(--mdstudio-ui-fg-3); opacity: 0.65; }
.mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-editor-stats { border-top: 0; padding-bottom: 16px; }
.mdstudio-preview-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; height: 40px; padding: 0 14px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-bg-base); }
.mdstudio-preview-tools { display: flex; align-items: center; justify-content: flex-end; gap: 6px; min-width: 0; margin-left: auto; }
.mdstudio-preview-meta { display: inline-flex; align-items: center; color: var(--mdstudio-ui-fg-2); font-size: 11px; line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mdstudio-sync-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; height: 28px; padding: 0 8px; border: 0; border-radius: var(--mdstudio-ui-radius-sm); background: transparent; color: var(--mdstudio-ui-fg-2); font: inherit; font-size: 12px; font-weight: 500; line-height: 1; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr); }
.mdstudio-sync-btn .mdstudio-icon { display: block; flex: none; }
.mdstudio-sync-btn:hover { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-sync-btn.is-active { background: var(--mdstudio-ui-active); color: var(--mdstudio-ui-fg-1); }
.mdstudio-device-switch { display: inline-flex; flex: none; align-items: center; gap: 2px; padding: 2px; border-radius: calc(var(--mdstudio-ui-radius-sm) + 2px); background: var(--mdstudio-ui-seg-track); }
.mdstudio-device-btn { height: 24px; padding: 0 9px; border: 0; border-radius: var(--mdstudio-ui-radius-sm); background: transparent; color: var(--mdstudio-ui-fg-2); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), box-shadow var(--mdstudio-ui-tr); }
.mdstudio-device-btn:hover { color: var(--mdstudio-ui-fg-1); }
.mdstudio-device-btn.is-active { background: var(--mdstudio-ui-seg-thumb); color: var(--mdstudio-ui-fg-1); font-weight: 600; box-shadow: var(--mdstudio-ui-shadow-soft); }
.mdstudio-stage { flex: 1; min-height: 0; overflow: hidden; display: flex; justify-content: center; align-items: stretch; padding: 18px 20px 56px; }
.mdstudio-stage.is-desktop { display: block; padding: 0; background: #ffffff; overflow: hidden; }
.mdstudio-preview-pane.is-preview-dark .mdstudio-stage.is-desktop { background: ${DARK_STAGE_DEFAULT}; }
.mdstudio-preview-pane.is-paper .mdstudio-stage.is-desktop { background: #ffffff; }
.mdstudio-preview-pane.is-paper.is-preview-dark .mdstudio-stage.is-desktop { background: ${DARK_STAGE_PAPER}; }
.mdstudio-device { width: 100%; max-width: 414px; height: 100%; min-height: 0; display: flex; flex-direction: column; border: 0.5px solid var(--mdstudio-ui-border-2); border-radius: var(--mdstudio-ui-radius-xl); overflow: hidden; background: #ffffff; color: #000000; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; box-shadow: var(--mdstudio-ui-shadow-panel); }
.mdstudio-preview-pane.is-preview-dark .mdstudio-device { background: ${DARK_STAGE_DEFAULT}; border-color: rgba(255, 255, 255, 0.14); }
.mdstudio-preview-pane.is-paper.is-preview-dark .mdstudio-device { background: ${DARK_STAGE_PAPER}; }
.mdstudio-device-screen { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 18px 22px 32px; }
.mdstudio-device.is-desktop { max-width: none; width: 100%; height: 100%; min-height: 0; border: 0; border-radius: 0; box-shadow: none; display: flex; flex-direction: column; }
.mdstudio-device.is-desktop .mdstudio-device-screen { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 24px 48px 48px; }
.mdstudio-device.is-desktop .mdstudio-preview-article { max-width: 760px; margin: 0 auto; }
.mdstudio-preview-article { max-width: 100%; overflow-wrap: break-word; }
.mdstudio-preview-article .mdstudio-scroll-body, .mdstudio-preview-article .mdstudio-scroll-track { overscroll-behavior: contain; scrollbar-width: thin; }
.mdstudio-preview-article .mdstudio-scroll-body::-webkit-scrollbar { width: 4px; }
.mdstudio-preview-article .mdstudio-scroll-track::-webkit-scrollbar { height: 4px; }
.mdstudio-preview-article .mdstudio-scroll-body::-webkit-scrollbar-thumb, .mdstudio-preview-article .mdstudio-scroll-track::-webkit-scrollbar-thumb { background: rgba(120, 126, 138, 0.3); border-radius: 999px; }
.mdstudio-preview-article a { cursor: default; }
.mdstudio-preview-article img[data-mdstudio-local="true"] { outline: 2px dashed rgba(245, 158, 11, 0.7); outline-offset: 3px; }
.mdstudio-drawer { position: relative; z-index: ${Z_LAYERS.drawerDocked}; order: 3; flex: 0 0 336px; width: 336px; min-width: 0; display: flex; flex-direction: column; background: var(--mdstudio-ui-sidebar); border-left: 0.5px solid var(--mdstudio-ui-border-3); }
.mdstudio-drawer-head { flex: none; display: flex; align-items: center; justify-content: space-between; height: 46px; padding: 0 10px 0 16px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); }
.mdstudio-drawer-title { font-size: 13.5px; font-weight: 600; color: var(--mdstudio-ui-fg-1); }
.mdstudio-drawer-tabs { flex: none; display: flex; align-items: stretch; gap: 14px; padding: 0 16px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); overflow-x: auto; scrollbar-width: none; }
.mdstudio-drawer-tabs::-webkit-scrollbar { display: none; }
.mdstudio-drawer-tab { position: relative; flex: none; display: inline-flex; align-items: center; gap: 5px; height: 38px; padding: 0 2px; border: 0; border-radius: 0; background: transparent; color: var(--mdstudio-ui-fg-2); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: color var(--mdstudio-ui-tr); }
.mdstudio-drawer-tab .mdstudio-icon { width: 14px; height: 14px; }
.mdstudio-drawer-tab:hover { color: var(--mdstudio-ui-fg-1); }
.mdstudio-drawer-tab.is-active { color: var(--mdstudio-ui-fg-1); font-weight: 600; }
.mdstudio-drawer-tab.is-active::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; border-radius: 1px; background: var(--mdstudio-ui-fg-1); }
.mdstudio-drawer [class*="mdstudio-tab-"] { display: none; }
.mdstudio-drawer[data-mdstudio-tab="theme"] .mdstudio-tab-theme { display: block; }
.mdstudio-drawer[data-mdstudio-tab="help"] .mdstudio-tab-help { display: block; }
.mdstudio-drawer-body { flex: 1; overflow: auto; padding-bottom: 20px; }
.mdstudio-section { padding: 14px 16px; border-bottom: 0.5px solid var(--mdstudio-ui-border-2); }
.mdstudio-section:last-child { border-bottom: 0; }
.mdstudio-section-title { margin: 0 0 10px; color: var(--mdstudio-ui-fg-2); font-size: 11.5px; font-weight: 600; letter-spacing: 0.02em; }
.mdstudio-section-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.mdstudio-section-head .mdstudio-section-title { margin-bottom: 0; }
.mdstudio-section-action { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: var(--mdstudio-ui-radius-sm); background: var(--mdstudio-ui-card-bg); color: var(--mdstudio-ui-fg-2); font: inherit; font-size: 11.5px; font-weight: 500; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), border-color var(--mdstudio-ui-tr); }
.mdstudio-section-action:hover:not(:disabled) { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); border-color: var(--mdstudio-ui-border-2); }
.mdstudio-section-action:disabled { opacity: 0.4; cursor: not-allowed; }
.mdstudio-theme-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.mdstudio-theme-card-wrap { position: relative; min-width: 0; display: flex; }
.mdstudio-theme-card-wrap > .mdstudio-theme-card { width: 100%; }
.mdstudio-theme-card-wrap > .mdstudio-theme-card .mdstudio-theme-name { padding-right: 24px; }
.mdstudio-theme-card { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding: 6px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: var(--mdstudio-ui-radius-md); background: var(--mdstudio-ui-card-bg); color: var(--mdstudio-ui-fg-1); text-align: left; cursor: pointer; transition: border-color var(--mdstudio-ui-tr), box-shadow var(--mdstudio-ui-tr), background-color var(--mdstudio-ui-tr); }
.mdstudio-theme-card:hover { border-color: var(--mdstudio-ui-border-4); }
.mdstudio-theme-card.is-active { border-color: var(--mdstudio-ui-border-selected); background: var(--mdstudio-ui-module); box-shadow: 0 0 0 1px var(--mdstudio-ui-border-selected) inset; }
.mdstudio-theme-card-edit { position: absolute; bottom: 5px; right: 5px; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--mdstudio-ui-fg-2); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr); }
.mdstudio-theme-card-edit:hover { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-theme-swatch { height: 44px; border-radius: 7px; padding: 7px 9px; display: flex; flex-direction: column; justify-content: center; gap: 5px; overflow: hidden; border: 0.5px solid var(--mdstudio-ui-border-2); }
.mdstudio-swatch-row { display: flex; align-items: center; gap: 4.5px; min-height: 9px; }
.mdstudio-swatch-row.is-center { justify-content: center; }
.mdstudio-swatch-vbar { width: 3px; height: 9px; border-radius: 1.5px; flex: none; }
.mdstudio-swatch-hbar { height: 3.5px; border-radius: 1.5px; flex: none; }
.mdstudio-swatch-index { width: 10px; height: 6px; border-radius: 1.5px; border-bottom: 1.5px solid transparent; flex: none; }
.mdstudio-swatch-pill { width: 56%; height: 9px; border-radius: 99px; padding: 0 5px; display: inline-flex; align-items: center; }
.mdstudio-swatch-chip { width: 58%; height: 9px; border-radius: 1px 3.5px 3.5px 1px; border-left: 2.5px solid transparent; padding: 0 5px; display: inline-flex; align-items: center; }
.mdstudio-swatch-corner { width: 4.5px; height: 4.5px; flex: none; }
.mdstudio-swatch-corner.is-tl { border-top: 1.5px solid transparent; border-left: 1.5px solid transparent; align-self: flex-start; }
.mdstudio-swatch-corner.is-br { border-bottom: 1.5px solid transparent; border-right: 1.5px solid transparent; align-self: flex-end; }
.mdstudio-swatch-badge { width: 9px; height: 7px; border-radius: 2px; flex: none; }
.mdstudio-swatch-stub { width: 11px; height: 7px; border-radius: 1.5px; flex: none; }
.mdstudio-swatch-lines { display: flex; flex-direction: column; gap: 3.5px; }
.mdstudio-theme-swatch-line { display: block; height: 2px; border-radius: 1px; }
.mdstudio-swatch-code { height: 13px; border-radius: 3.5px; padding: 0 6px; background: #0d1117; display: flex; align-items: center; gap: 4px; }
.mdstudio-swatch-token { height: 2px; border-radius: 1px; }
.mdstudio-swatch-card { height: 12px; border-radius: 1px 3.5px 3.5px 1px; border-left: 2px solid transparent; padding: 0 5px; display: flex; align-items: center; }
.mdstudio-swatch-seal-row { display: flex; align-items: center; justify-content: space-between; }
.mdstudio-swatch-seal { width: 4.5px; height: 4.5px; border-radius: 1px; opacity: 0.85; flex: none; }
.mdstudio-swatch-brief { height: 11px; border-radius: 0 0 3px 3px; border-top: 1.5px solid transparent; padding: 0 5px; display: flex; align-items: center; }
.mdstudio-swatch-pop { width: 88%; height: 11px; border-radius: 3px; background: #fef9c3; border: 1px solid #18181b; box-shadow: 2px 2px 0 #facc15; padding: 0 5px; display: flex; align-items: center; }
.mdstudio-swatch-custom-dot { width: 6px; height: 6px; margin-left: auto; border-radius: 50%; border: 1.5px solid transparent; flex: none; }
.mdstudio-theme-name { font-size: 12px; font-weight: 600; color: var(--mdstudio-ui-fg-1); padding: 0 2px 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.mdstudio-code-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
.mdstudio-code-card { display: flex; align-items: center; gap: 7px; min-height: 36px; padding: 5px 7px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: 10px; background: var(--mdstudio-ui-card-bg); color: var(--mdstudio-ui-fg-1); text-align: left; cursor: pointer; transition: border-color var(--mdstudio-ui-tr), box-shadow var(--mdstudio-ui-tr), background-color var(--mdstudio-ui-tr); }
.mdstudio-code-card:hover { border-color: var(--mdstudio-ui-border-4); }
.mdstudio-code-card.is-active { border-color: var(--mdstudio-ui-border-selected); background: var(--mdstudio-ui-module); box-shadow: 0 0 0 1px var(--mdstudio-ui-border-selected) inset; }
.mdstudio-code-swatch { width: 34px; height: 25px; flex: none; display: flex; flex-direction: column; justify-content: center; gap: 3px; padding: 4px 5px; border-radius: 5px; border: 0.5px solid var(--mdstudio-ui-border-2); }
.mdstudio-code-swatch-dot { width: 4.5px; height: 4.5px; border-radius: 50%; }
.mdstudio-code-swatch-line { height: 2px; border-radius: 1px; }
.mdstudio-code-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 500; }
.mdstudio-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 32px; }
.mdstudio-row-label { font-size: 12.5px; color: var(--mdstudio-ui-fg-1); }
.mdstudio-value { color: var(--mdstudio-ui-fg-2); font-family: var(--mdstudio-ui-font-code); font-size: 11px; }
.mdstudio-control-group { margin-top: 12px; }
.mdstudio-capsule-track { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; height: 34px; margin-top: 6px; padding: 3px; border-radius: 17px; background: var(--mdstudio-ui-seg-track); }
.mdstudio-capsule-track.is-stepper { grid-template-columns: 32px repeat(4, minmax(0, 1fr)) 32px; }
.mdstudio-capsule-seg, .mdstudio-capsule-step { display: inline-flex; align-items: center; justify-content: center; height: 28px; padding: 0 2px; border: 0; border-radius: 14px; background: transparent; color: var(--mdstudio-ui-fg-2); font-family: var(--mdstudio-ui-font-code); font-size: 11.5px; font-weight: 500; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr); }
.mdstudio-capsule-seg:hover:not(:disabled), .mdstudio-capsule-step:hover:not(:disabled) { color: var(--mdstudio-ui-fg-1); background: var(--mdstudio-ui-hover); }
.mdstudio-capsule-seg.is-active { background: var(--mdstudio-ui-seg-thumb); color: var(--mdstudio-ui-fg-1); font-weight: 600; box-shadow: var(--mdstudio-ui-shadow-soft); }
.mdstudio-capsule-step { font-size: 14px; font-weight: 600; }
.mdstudio-capsule-step:disabled { opacity: 0.35; cursor: default; }
.mdstudio-toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 36px; padding: 6px 0; }
.mdstudio-toggle-copy { min-width: 0; }
.mdstudio-switch { position: relative; flex: none; width: 36px; height: 20px; padding: 0; border: 0; border-radius: 10px; background: var(--mdstudio-ui-switch-off); cursor: pointer; transition: background-color var(--mdstudio-ui-dur) var(--mdstudio-ui-ease); }
.mdstudio-switch.is-on { background: var(--mdstudio-ui-brand); }
.mdstudio-switch-thumb { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--mdstudio-ui-switch-thumb); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25); transition: transform var(--mdstudio-ui-dur) var(--mdstudio-ui-ease); }
body[data-ds-dark-theme] .mdstudio-switch.is-on .mdstudio-switch-thumb { background: var(--mdstudio-ui-btn-primary-fg); }
.mdstudio-switch.is-on .mdstudio-switch-thumb { transform: translateX(16px); }
.mdstudio-accent-row { display: flex; align-items: center; gap: 8px; }
.mdstudio-color { width: 32px; height: 26px; padding: 0; border: 0.5px solid var(--mdstudio-ui-border-4); border-radius: 6px; background: transparent; cursor: pointer; }
.mdstudio-color::-webkit-color-swatch-wrapper { padding: 3px; }
.mdstudio-color::-webkit-color-swatch { border: 0; border-radius: 4px; }
.mdstudio-hex { font-family: var(--mdstudio-ui-font-code); font-size: 11px; color: var(--mdstudio-ui-fg-2); text-transform: uppercase; }
.mdstudio-presets { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.mdstudio-preset { width: 18px; height: 18px; padding: 0; border: 0.5px solid var(--mdstudio-ui-border-4); border-radius: 50%; cursor: pointer; }
.mdstudio-preset.is-active { box-shadow: 0 0 0 2px var(--mdstudio-ui-sidebar), 0 0 0 3.5px var(--mdstudio-ui-fg-1); }
.mdstudio-css-workbench { display: flex; flex-direction: column; min-height: 0; }
.mdstudio-css-head { flex: none; display: flex; align-items: center; gap: 6px; min-height: 40px; padding: 5px 10px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-bg-base); flex-wrap: wrap; }
.mdstudio-css-back-btn { flex: none; height: 28px; padding: 0 8px; font-size: 12px; }
.mdstudio-css-name, .mdstudio-dsh-input-wrap.mdstudio-css-name-wrap, .mdstudio-css-name-wrap { flex: 0 1 180px; width: auto; min-width: 112px; height: 28px; font-size: 12.5px; }
.mdstudio-custom-status-wrap { flex: none; display: inline-flex; }
.mdstudio-css-toolbar { flex: none; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.mdstudio-custom-bar { flex: none; display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 4px 12px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-bg-1); }
.mdstudio-custom-chips { flex: 1; min-width: 0; display: flex; align-items: center; gap: 5px; overflow-x: auto; scrollbar-width: none; padding: 1px 0; }
.mdstudio-custom-chips::-webkit-scrollbar { display: none; }
.mdstudio-custom-chip { flex: none; display: inline-flex; align-items: center; gap: 5px; max-width: 160px; height: 25px; padding: 0 9px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: 999px; background: var(--mdstudio-ui-card-bg); color: var(--mdstudio-ui-fg-2); font: inherit; font-size: 11.5px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), border-color var(--mdstudio-ui-tr); }
.mdstudio-custom-chip:hover { color: var(--mdstudio-ui-fg-1); border-color: var(--mdstudio-ui-border-2); }
.mdstudio-custom-chip.is-active { border-color: var(--mdstudio-ui-border-selected); background: var(--mdstudio-ui-module); color: var(--mdstudio-ui-fg-1); font-weight: 600; }
.mdstudio-custom-chip.is-draft { border-style: dashed; cursor: default; }
.mdstudio-custom-chip-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; }
.mdstudio-custom-chip-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-custom-add-btn, .mdstudio-section-action { flex: none; height: 26px; font-size: 11.5px; }
.mdstudio-css-btn, .mdstudio-modal .mdstudio-css-btn { height: 28px; padding: 0 10px; border-radius: var(--mdstudio-ui-radius-sm); font-size: 12px; }
.mdstudio-css-btn.is-danger { color: var(--mdstudio-ui-error) !important; border-color: transparent; background: transparent; box-shadow: none; }
.mdstudio-css-btn.is-danger:hover:not(:disabled) { background: var(--mdstudio-ui-danger-hover) !important; color: var(--mdstudio-ui-error) !important; }
.mdstudio-css-editor-wrap { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.mdstudio-css { flex: 1 1 auto; width: 100%; height: 100%; min-height: 0; max-height: none; resize: none; padding: 16px 20px 48px; border: 0.5px solid transparent; border-radius: 0; outline: none; background: transparent; color: var(--mdstudio-ui-fg-1); font-family: var(--mdstudio-ui-font-code); font-size: 13px; line-height: 1.68; tab-size: 2; }
.mdstudio-css::placeholder { color: var(--mdstudio-ui-fg-3); }
.mdstudio-css-codemirror { flex: 1 1 auto; min-height: 0; border: 0; border-radius: 0; overflow: hidden; background: transparent; }
.mdstudio-css-codemirror .mdstudio-codemirror, .mdstudio-css-codemirror .cm-editor, .mdstudio-css-codemirror .cm-scroller { height: 100%; min-height: 0; }
.mdstudio-css-codemirror .cm-scroller { overflow: auto; }
.mdstudio-css-actions { display: flex; align-items: center; gap: 6px; margin-top: 4px; flex-wrap: wrap; }
.mdstudio-help { margin: 8px 0 0; color: var(--mdstudio-ui-fg-2); font-size: 11.5px; line-height: 1.6; }
.mdstudio-help-desc { margin: 0 0 10px; font-size: 12px; line-height: 1.55; color: var(--mdstudio-ui-fg-2); }
.mdstudio-shortcuts { display: flex; flex-direction: column; gap: 6px; }
.mdstudio-shortcut { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--mdstudio-ui-fg-2); font-size: 11.5px; line-height: 1.45; }
.mdstudio-shortcut kbd { flex: none; padding: 1px 5px; border: 0.5px solid var(--mdstudio-ui-border-4); border-radius: 5px; background: var(--mdstudio-ui-card-bg); color: var(--mdstudio-ui-fg-2); font-family: var(--mdstudio-ui-font-code); font-size: 10px; line-height: 16px; }
.mdstudio-title-input, .mdstudio-search-input, .mdstudio-select, .mdstudio-input, .mdstudio-css, .mdstudio-css-codemirror { transition: border-color var(--mdstudio-ui-tr), box-shadow var(--mdstudio-ui-tr), background-color var(--mdstudio-ui-tr); }
.mdstudio-title-input:hover:not(:focus), .mdstudio-search-input:hover:not(:focus), .mdstudio-select:hover:not(:focus), .mdstudio-input:hover:not(:focus), .mdstudio-css:hover:not(:focus) { border-color: var(--mdstudio-ui-border-2); }
.mdstudio-title-input:focus, .mdstudio-search-input:focus, .mdstudio-select:focus, .mdstudio-input:focus, .mdstudio-css:focus { outline: none; border-color: var(--mdstudio-ui-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--mdstudio-ui-brand) 12%, transparent); }
.mdstudio-title-input:focus { background: var(--mdstudio-ui-bg-1); }
.mdstudio-host-error { margin-top: 8px; padding: 8px 10px; border: 0.5px solid color-mix(in srgb, var(--mdstudio-ui-error) 30%, transparent); border-radius: var(--mdstudio-ui-radius-sm); background: color-mix(in srgb, var(--mdstudio-ui-error) 8%, transparent); color: var(--mdstudio-ui-error); font-size: 11.5px; line-height: 1.55; word-break: break-word; }
.mdstudio-menu-scrim { position: fixed; inset: 0; z-index: ${Z_LAYERS.menuScrim}; background: transparent; border: 0; padding: 0; cursor: default; }
.mdstudio-menu-wrap { position: relative; flex: none; display: inline-flex; }
.mdstudio-menu { position: fixed; z-index: ${Z_LAYERS.menu}; top: 48px; right: 12px; width: 244px; max-height: min(calc(100vh - 112px), 640px); overflow: auto; padding: 4px; border: 0; border-radius: var(--mdstudio-ui-radius-lg); background: var(--mdstudio-ui-menu); backdrop-filter: var(--mdstudio-ui-blur); -webkit-backdrop-filter: var(--mdstudio-ui-blur); box-shadow: var(--mdstudio-ui-shadow-prominent); font-family: var(--mdstudio-ui-font-ui); }
.mdstudio-menu.is-align-start { left: 0; right: auto; }
[data-menu-material].mdstudio-header-menu { max-height: min(760px, 100%); }
[data-menu-material].mdstudio-format-menu { max-height: min(560px, 100%); }
.mdstudio-menu-group, .mdstudio-slash-head, .mdstudio-outline-head { padding: 6px 8px; color: var(--mdstudio-ui-fg-3); font-size: 11px; font-weight: 500; line-height: 15px; }
.mdstudio-menu-sep { height: 0.5px; margin: 4px 6px; background: var(--mdstudio-ui-border-2); }
.mdstudio-drop-item { display: flex; align-items: center; gap: 6px; width: 100%; min-height: 34px; margin: 0; padding: 6px 8px; border: 0; border-radius: var(--mdstudio-ui-radius-md); background: transparent; color: var(--mdstudio-ui-fg-1); font: inherit; font-size: 13px; line-height: 20px; text-align: left; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr); }
.mdstudio-drop-item:disabled { opacity: 0.42; cursor: not-allowed; }
.mdstudio-drop-item:hover:not(:disabled), .mdstudio-drop-item:focus-visible:not(:disabled), .mdstudio-drop-item.is-active:not(:disabled), .mdstudio-drop-item.is-checked:not(:disabled), .mdstudio-drop-item[aria-selected="true"]:not(:disabled), .mdstudio-drop-item[aria-current="true"]:not(:disabled) { background: var(--mdstudio-ui-hover); color: var(--mdstudio-ui-fg-1); }
.mdstudio-drop-item:focus-visible { outline: 2px solid var(--mdstudio-ui-brand); outline-offset: -2px; }
.mdstudio-menu-icon-slot { width: 14px; height: 14px; flex: none; display: inline-flex; align-items: center; justify-content: center; color: var(--mdstudio-ui-fg-2); }
.mdstudio-menu-icon-slot .mdstudio-icon, .mdstudio-menu-item .mdstudio-icon { width: 14px; height: 14px; color: inherit; flex: none; }
.mdstudio-menu-item:hover .mdstudio-menu-icon-slot, .mdstudio-menu-item.is-active .mdstudio-menu-icon-slot { color: var(--mdstudio-ui-fg-1); }
.mdstudio-menu-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-menu-shortcut { flex: none; display: inline-flex; align-items: center; gap: 2px; color: var(--mdstudio-ui-fg-3); font-size: 11px; line-height: 16px; white-space: nowrap; }
.mdstudio-menu-shortcut kbd { font: inherit; }
.mdstudio-menu-check { flex: none; display: inline-flex; align-items: center; color: var(--mdstudio-ui-fg-1); }
.mdstudio-menu-check .mdstudio-icon { width: 14px; height: 14px; color: inherit; }
.mdstudio-drop-item.is-danger, .mdstudio-drop-item.is-danger .mdstudio-menu-icon-slot, .mdstudio-drop-item.is-danger .mdstudio-icon { color: var(--mdstudio-ui-error); }
.mdstudio-drop-item.is-danger:hover { background: var(--mdstudio-ui-danger-hover); color: var(--mdstudio-ui-error); }
.mdstudio-modal-scrim { position: fixed; z-index: ${Z_LAYERS.modalScrim}; inset: 0; display: flex; align-items: center; justify-content: center; padding: max(20px, var(--dsh-frame-overlay-top, 20px)) 20px 20px; background: var(--mdstudio-ui-mask); backdrop-filter: var(--dsw-mask-blur, blur(6px)); -webkit-backdrop-filter: var(--dsw-mask-blur, blur(6px)); }
.mdstudio-modal { color: var(--mdstudio-ui-fg-1); font-family: var(--mdstudio-ui-font-ui); }
.mdstudio-fallback-modal { width: min(520px, calc(100vw - 32px)); max-height: min(640px, 100%); display: flex; flex-direction: column; overflow: hidden; padding: 20px 24px 24px; border: 0; border-radius: var(--mdstudio-ui-radius-panel); background: var(--mdstudio-ui-modal-bg); box-shadow: var(--mdstudio-ui-shadow-prominent); }
.mdstudio-modal-content { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.mdstudio-modal-content > div:last-child:not(.mdstudio-modal-head) { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.mdstudio-modal-head { display: flex; flex-direction: row; align-items: center; justify-content: space-between; gap: 10px; }
.mdstudio-modal-title { margin: 0; flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 7px; font-size: 16px; font-weight: 500; line-height: 24px; color: var(--mdstudio-ui-fg-1); overflow-wrap: anywhere; }
.mdstudio-modal-warn-icon { color: var(--mdstudio-ui-warn); flex: none; }
.mdstudio-modal-desc { margin: 8px 0 0; color: var(--mdstudio-ui-fg-2); font-size: 13.5px; line-height: 1.55; }
.mdstudio-modal-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; margin-top: 14px; }
.mdstudio-modal-footer { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 20px; }
.mdstudio-modal.mdstudio-dialog-prompt { width: min(420px, calc(100vw - 32px)); }
.mdstudio-modal.mdstudio-import-mode-dialog { width: min(440px, calc(100vw - 32px)); }
.mdstudio-modal.mdstudio-library-modal { width: min(680px, calc(100vw - 32px)); max-height: min(82vh, 720px, 100%); overflow: hidden; padding: 0; gap: 0; display: flex; flex-direction: column; }
.mdstudio-modal.mdstudio-workspace-modal { width: min(640px, calc(100vw - 32px)); max-height: min(82vh, 720px, 100%); overflow: hidden; padding: 0; gap: 0; display: flex; flex-direction: column; }
.mdstudio-fallback-modal.is-headless { padding: 0; }
.mdstudio-modal.mdstudio-conflict-dialog { width: min(560px, calc(100vw - 32px)); max-height: min(640px, 100%); display: flex; flex-direction: column; overflow: hidden; }
.mdstudio-library-head { display: flex; align-items: center; gap: 8px; padding: 12px 12px 10px 14px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); flex: none; }
.mdstudio-library-search, .mdstudio-library-search-wrap { flex: 1 1 160px; min-width: 100px; height: 28px; font-size: 12.5px; }
.mdstudio-library-seg { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: calc(var(--mdstudio-ui-radius-sm) + 2px); background: var(--mdstudio-ui-seg-track); flex: none; }
.mdstudio-library-tab { height: 24px; padding: 0 10px; border: 0; border-radius: var(--mdstudio-ui-radius-sm); background: transparent; color: var(--mdstudio-ui-fg-2); font: inherit; font-size: 12px; font-weight: 500; line-height: 24px; white-space: nowrap; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), box-shadow var(--mdstudio-ui-tr); }
.mdstudio-library-tab:hover { color: var(--mdstudio-ui-fg-1); }
.mdstudio-library-tab.is-active { background: var(--mdstudio-ui-seg-thumb); color: var(--mdstudio-ui-fg-1); font-weight: 600; box-shadow: var(--mdstudio-ui-shadow-soft); }
.mdstudio-library-new-btn { flex: none; height: 28px; }
.mdstudio-library-head .mdstudio-icon-btn { width: 28px; height: 28px; flex: none; }
[data-menu-material].mdstudio-library-menu { min-width: 210px; }
.mdstudio-library-trash-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 14px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); color: var(--mdstudio-ui-fg-3); font-size: 12px; flex: none; }
.mdstudio-library-empty-trash { color: var(--mdstudio-ui-error); }
.mdstudio-library-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; padding: 8px; }
.mdstudio-library-empty { margin: 0; padding: 20px 12px; text-align: center; color: var(--mdstudio-ui-fg-3); }
.mdstudio-library-list { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 2px; max-height: min(58vh, 500px); overflow: auto; }
.mdstudio-library-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 40px; padding: 6px 10px; border: 0; border-radius: var(--mdstudio-ui-radius-md); background: transparent; transition: background-color var(--mdstudio-ui-tr); }
.mdstudio-library-row:hover, .mdstudio-library-row:focus-within { background: var(--mdstudio-ui-hover); }
.mdstudio-library-row.is-active { background: var(--mdstudio-ui-active); }
.mdstudio-library-main { flex: 1 1 0%; min-width: 0; display: flex; align-items: center; gap: 10px; padding: 0; border: 0; background: transparent; color: var(--mdstudio-ui-fg-1); font: inherit; text-align: left; cursor: pointer; }
.mdstudio-library-main.is-trash { cursor: default; padding-left: 2px; }
.mdstudio-library-dot { flex: none; }
.mdstudio-library-dot-spacer { width: 7px; height: 7px; flex: none; }
.mdstudio-library-row-body { flex: 1 1 0%; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.mdstudio-library-title-line { display: flex; align-items: center; gap: 6px; min-width: 0; }
.mdstudio-library-title { display: block; overflow: hidden; font-size: 13px; font-weight: 500; line-height: 20px; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-library-row.is-active .mdstudio-library-title { font-weight: 600; }
.mdstudio-library-current { flex: none; padding: 1px 6px; border-radius: 999px; background: var(--mdstudio-ui-bg-1); color: var(--mdstudio-ui-fg-2); font-size: 11px; line-height: 16px; }
.mdstudio-library-tail { position: relative; flex: none; display: flex; align-items: center; justify-content: flex-end; min-width: 28px; min-height: 28px; }
.mdstudio-library-meta { display: block; color: var(--mdstudio-ui-fg-3); font-size: 11.5px; line-height: 16px; white-space: nowrap; transition: opacity var(--mdstudio-ui-tr); }
.mdstudio-library-row.is-active .mdstudio-library-meta { color: var(--mdstudio-ui-fg-2); }
.mdstudio-library-row-actions { display: flex; align-items: center; gap: 4px; flex: none; transition: opacity var(--mdstudio-ui-tr); }
@media (hover: hover) {
  .mdstudio-library-row:not(.is-trash-row) .mdstudio-library-row-actions { position: absolute; right: 0; top: 50%; transform: translateY(-50%); opacity: 0; pointer-events: none; }
  .mdstudio-library-row:not(.is-trash-row):hover .mdstudio-library-row-actions, .mdstudio-library-row:not(.is-trash-row):focus-within .mdstudio-library-row-actions { opacity: 1; pointer-events: auto; }
  .mdstudio-library-row:not(.is-trash-row):hover .mdstudio-library-meta, .mdstudio-library-row:not(.is-trash-row):focus-within .mdstudio-library-meta { opacity: 0; pointer-events: none; }
}
.mdstudio-library-icon-action { width: 28px; height: 28px; border-radius: var(--mdstudio-ui-radius-sm); color: var(--mdstudio-ui-fg-3); }
.mdstudio-library-icon-action.is-danger:hover, .mdstudio-library-icon-action.is-danger:focus-visible { color: var(--mdstudio-ui-error); background: var(--mdstudio-ui-danger-hover); }
.mdstudio-library-snippet { display: block; color: var(--mdstudio-ui-fg-2); font-size: 11.5px; line-height: 1.45; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-search-hit { border-radius: 3px; padding: 0 1px; background: color-mix(in srgb, var(--mdstudio-ui-info) 16%, transparent); color: var(--mdstudio-ui-fg-1); }
.mdstudio-import-mode-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; width: 100%; }
.mdstudio-conflict-list { flex: 1 1 auto; overflow: auto; display: flex; flex-direction: column; gap: 8px; margin: 6px 0; }
.mdstudio-conflict-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 11px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: 10px; background: var(--mdstudio-ui-card-bg); }
.mdstudio-conflict-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.mdstudio-conflict-copy strong { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-conflict-meta { color: var(--mdstudio-ui-fg-3); font-size: 11px; }
.mdstudio-conflict-seg .mdstudio-library-tab { height: 24px; line-height: 24px; padding: 0 8px; font-size: 11.5px; }
.mdstudio-conflict-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; width: 100%; }
.mdstudio-workspace-search, .mdstudio-workspace-search-wrap { flex: 1 1 140px; min-width: 100px; height: 28px; font-size: 12.5px; }
.mdstudio-workspace-loc { display: inline-flex; align-items: center; gap: 5px; max-width: 180px; height: 26px; padding: 0 9px; border-radius: 999px; background: var(--mdstudio-ui-module); color: var(--mdstudio-ui-fg-2); font-size: 11.5px; flex: none; }
.mdstudio-workspace-loc-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-menu-material].mdstudio-workspace-menu { min-width: 196px; }
.mdstudio-workspace-tree { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 2px; max-height: min(58vh, 500px); overflow: auto; }
.mdstudio-workspace-root { display: block; width: 100%; text-align: left; border: 0; background: transparent; color: var(--mdstudio-ui-fg-1); font: inherit; font-size: 12.5px; font-weight: 600; padding: 7px 10px; border-radius: var(--mdstudio-ui-radius-md); cursor: pointer; transition: background-color var(--mdstudio-ui-tr); }
.mdstudio-workspace-root:hover, .mdstudio-workspace-root.is-selected { background: var(--mdstudio-ui-hover); }
.mdstudio-workspace-row { display: flex; align-items: center; gap: 6px; min-height: 36px; padding-right: 4px; border-radius: var(--mdstudio-ui-radius-md); transition: background-color var(--mdstudio-ui-tr); }
.mdstudio-workspace-row[draggable="true"] { cursor: grab; }
.mdstudio-workspace-row:hover, .mdstudio-workspace-row:focus-within { background: var(--mdstudio-ui-hover); }
.mdstudio-workspace-row.is-selected { background: var(--mdstudio-ui-active); }
.mdstudio-workspace-dir { flex: 1; min-width: 0; display: inline-flex; align-items: center; gap: 6px; border: 0; background: transparent; color: var(--mdstudio-ui-fg-1); font: inherit; font-size: 13px; text-align: left; padding: 6px 4px; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-workspace-dir .mdstudio-icon, .mdstudio-workspace-file .mdstudio-icon { flex: none; color: var(--mdstudio-ui-fg-3); }
.mdstudio-workspace-caret { display: inline-flex; align-items: center; flex: none; color: var(--mdstudio-ui-fg-3); }
.mdstudio-workspace-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-workspace-file { display: inline-flex; align-items: center; gap: 7px; padding: 6px 0; }
.mdstudio-workspace-actions { display: flex; align-items: center; gap: 2px; margin-left: auto; transition: opacity var(--mdstudio-ui-tr); }
@media (hover: hover) {
  .mdstudio-workspace-actions { opacity: 0; pointer-events: none; }
  .mdstudio-workspace-row:hover .mdstudio-workspace-actions, .mdstudio-workspace-row:focus-within .mdstudio-workspace-actions { opacity: 1; pointer-events: auto; }
}
.mdstudio-workspace-row .mdstudio-library-main { flex: 1; min-width: 0; gap: 7px; }
.mdstudio-toast { position: fixed; z-index: ${Z_LAYERS.toast}; left: 50%; bottom: 20px; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 8px; max-width: min(520px, calc(100% - 32px)); padding: 8px 16px; border: 0; border-radius: 999px; background: var(--mdstudio-ui-toast-bg); color: var(--mdstudio-ui-toast-fg); box-shadow: var(--mdstudio-ui-shadow-prominent); font-family: var(--mdstudio-ui-font-ui); font-size: 12.5px; font-weight: 500; line-height: 1.35; pointer-events: none; }
.mdstudio-toast-icon { display: inline-flex; align-items: center; flex: none; color: var(--mdstudio-ui-toast-success); }
.mdstudio-toast.is-error .mdstudio-toast-icon { color: var(--mdstudio-ui-toast-error); }
.mdstudio-toast.is-info .mdstudio-toast-icon { color: var(--mdstudio-ui-toast-info); }
.mdstudio-copy-holder { position: fixed; top: 0; left: -10000px; width: 1px; height: 1px; overflow: hidden; opacity: 0; pointer-events: none; white-space: pre-wrap; }
.mdstudio-hidden-input { display: none; }
.mdstudio-skill-split.is-floating { position: absolute; z-index: ${Z_LAYERS.selectionBubble}; display: inline-flex; align-items: center; min-width: 0; flex: none; height: 32px; padding: 2px; border: 0.5px solid var(--mdstudio-ui-border-2); border-radius: 10px; background: var(--mdstudio-ui-card-bg); box-shadow: var(--mdstudio-ui-shadow-panel); }
.mdstudio-skill-run-btn { gap: 3px; min-width: 26px; padding: 0 5px 0 6px; border-radius: 8px 4px 4px 8px; flex: 0 1 auto; overflow: hidden; white-space: nowrap; }
.mdstudio-skill-run-btn:only-child { padding: 0 8px; border-radius: 8px; }
.mdstudio-skill-run-btn .mdstudio-icon { width: 14px; height: 14px; flex: none; }
.mdstudio-skill-run-label { min-width: 0; max-width: 84px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-skill-menu-anchor { display: inline-flex; align-items: center; flex: none; }
.mdstudio-skill-caret-btn { min-width: 18px; width: 18px; padding: 0; border-radius: 4px 8px 8px 4px; flex: none; }
.mdstudio-skill-caret-btn .mdstudio-icon { width: 12px; height: 12px; }
.mdstudio-skill-menu-list { min-width: 228px; }
.mdstudio-ai-banner { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 12px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-bg-1); font-size: 12px; }
.mdstudio-ai-banner-main { display: flex; align-items: center; gap: 7px; min-width: 0; overflow: hidden; }
.mdstudio-ai-banner-title { font-weight: 600; color: var(--mdstudio-ui-fg-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mdstudio-ai-banner-actions { display: inline-flex; align-items: center; gap: 6px; flex: none; }
.mdstudio-ai-fallback-stack { flex: none; display: flex; flex-direction: column; gap: 8px; max-height: 240px; overflow-y: auto; padding: 8px 14px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-bg-base); }
.mdstudio-ai-fallback-diff { border-radius: 6px; overflow: hidden; }
.mdstudio-ai-fallback-del { position: relative; padding: 4px 10px; background: var(--mdstudio-ui-diff-del-bg); box-shadow: inset 3px 0 0 var(--mdstudio-ui-diff-del-bar); font-size: 14px; line-height: 1.75; color: var(--mdstudio-ui-fg-1); white-space: pre-wrap; word-break: break-word; }
.cm-editor .mdstudio-cm-ai-del-line { position: relative; margin: 0 -10px; padding: 0 10px !important; border-radius: 0; background: var(--mdstudio-ui-diff-del-bg); box-shadow: 0 1px 0 var(--mdstudio-ui-diff-del-bg); }
.cm-editor .mdstudio-cm-ai-del-line::before { content: ""; position: absolute; left: 0; top: 0; bottom: -1px; width: 3px; background: var(--mdstudio-ui-diff-del-bar); pointer-events: none; }
.cm-editor .mdstudio-cm-ai-del-line.is-first { border-radius: 6px 6px 0 0; padding-top: 3px !important; }
.cm-editor .mdstudio-cm-ai-del-line.is-first::before { border-top-left-radius: 6px; }
.cm-editor .mdstudio-cm-ai-del-line.is-last { padding-bottom: 3px !important; box-shadow: none; }
.cm-editor .mdstudio-cm-ai-del-line.is-last::before { bottom: 0; }
.mdstudio-ai-ghost-collapse { display: grid; grid-template-rows: 1fr; opacity: 1; transform: translateY(0); margin: 0 -10px; pointer-events: none; transition: grid-template-rows 185ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease, transform 185ms cubic-bezier(0.22, 1, 0.36, 1); }
.mdstudio-ai-ghost-collapse.is-accept.is-collapsing { grid-template-rows: 0fr; opacity: 0; transform: translateY(-4px); }
.mdstudio-ai-ghost-collapse.is-reject.is-collapsing { grid-template-rows: 0fr; opacity: 0; transform: translateY(4px); }
.mdstudio-ai-ghost-inner { overflow: hidden; min-height: 0; }
.mdstudio-ai-ghost-del, .mdstudio-ai-ghost-add { position: relative; padding: 3px 10px; color: var(--mdstudio-ui-fg-1); font-size: inherit; line-height: 1.8; white-space: pre-wrap; word-break: break-word; }
.mdstudio-ai-ghost-del { border-radius: 6px 6px 0 0; background: var(--mdstudio-ui-diff-del-bg); }
.mdstudio-ai-ghost-del::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; border-top-left-radius: 6px; background: var(--mdstudio-ui-diff-del-bar); }
.mdstudio-ai-ghost-add { border-radius: 0 0 6px 6px; background: var(--mdstudio-ui-diff-add-bg); }
.mdstudio-ai-ghost-add::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; border-bottom-left-radius: 6px; background: var(--mdstudio-ui-diff-add-bar); }
@keyframes mdstudio-ink-settle { 0%, 36% { background-color: rgba(48, 164, 108, 0.28); } 100% { background-color: transparent; } }
@keyframes mdstudio-ink-settle-dark { 0%, 36% { background-color: rgba(46, 160, 67, 0.36); } 100% { background-color: transparent; } }
.cm-editor .mdstudio-cm-ai-ink-settle { border-radius: 3px; padding: 1px 1px; animation: mdstudio-ink-settle 620ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
[data-ds-dark-theme] .cm-editor .mdstudio-cm-ai-ink-settle { animation-name: mdstudio-ink-settle-dark; }
@keyframes mdstudio-reject-band { 0% { background-color: var(--mdstudio-ui-diff-del-bg); box-shadow: 0 1px 0 var(--mdstudio-ui-diff-del-bg); } 100% { background-color: transparent; box-shadow: 0 1px 0 transparent; } }
@keyframes mdstudio-reject-bar { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes mdstudio-reject-word { 0% { background-color: rgba(229, 72, 77, 0.25); text-decoration-color: rgba(220, 38, 38, 0.72); } 100% { background-color: transparent; text-decoration-color: transparent; } }
@keyframes mdstudio-reject-word-dark { 0% { background-color: rgba(248, 81, 73, 0.34); text-decoration-color: rgba(255, 123, 114, 0.85); } 100% { background-color: transparent; text-decoration-color: transparent; } }
.cm-editor .mdstudio-cm-ai-reject-line { position: relative; margin: 0 -10px; padding: 0 10px !important; animation: mdstudio-reject-band 200ms ease forwards; }
.cm-editor .mdstudio-cm-ai-reject-line::before { content: ""; position: absolute; left: 0; top: 0; bottom: -1px; width: 3px; background: var(--mdstudio-ui-diff-del-bar); pointer-events: none; animation: mdstudio-reject-bar 180ms ease forwards; }
.cm-editor .mdstudio-cm-ai-reject-line.is-first { border-radius: 6px 6px 0 0; }
.cm-editor .mdstudio-cm-ai-reject-line.is-first::before { border-top-left-radius: 6px; }
.cm-editor .mdstudio-cm-ai-reject-line.is-last::before { bottom: 0; }
.cm-editor .mdstudio-cm-ai-reject-range { border-radius: 3px; animation: mdstudio-reject-band 200ms ease forwards; }
.cm-editor .mdstudio-cm-ai-reject-word { border-radius: 3px; padding: 1px 1px; text-decoration: line-through; animation: mdstudio-reject-word 190ms ease forwards; }
[data-ds-dark-theme] .cm-editor .mdstudio-cm-ai-reject-word { animation-name: mdstudio-reject-word-dark; }
.mdstudio-ai-inline-card { box-sizing: border-box; position: relative; margin: 0 -10px 8px; padding: 4px 10px 8px; border: 0; border-radius: 0 0 6px 6px; background: var(--mdstudio-ui-diff-add-bg); font-family: inherit; white-space: normal; }
.mdstudio-ai-inline-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; border-bottom-left-radius: 6px; background: var(--mdstudio-ui-diff-add-bar); pointer-events: none; }
.mdstudio-ai-inline-card.is-insert { margin-top: 4px; padding-top: 6px; border-radius: 6px; }
.mdstudio-ai-inline-card.is-insert::before { border-top-left-radius: 6px; }
.mdstudio-ai-fallback-stack .mdstudio-ai-inline-card { margin: 0; padding: 4px 10px 8px; font-size: 14px; }
.mdstudio-ai-inline-card.is-error { margin-top: 4px; padding: 6px 10px; border-radius: 6px; background: var(--mdstudio-ui-diff-del-bg); }
.mdstudio-ai-inline-card.is-error::before { border-top-left-radius: 6px; background: var(--mdstudio-ui-diff-del-bar); }
.mdstudio-ai-inline-prose { font-size: inherit; line-height: 1.8; color: var(--mdstudio-ui-fg-1); white-space: pre-wrap; word-break: break-word; }
.mdstudio-ai-add-word { border-radius: 3px; padding: 1px 1px; background: rgba(48, 164, 108, 0.28); }
[data-ds-dark-theme] .mdstudio-ai-add-word { background: rgba(46, 160, 67, 0.36); }
.mdstudio-ai-del-word { border-radius: 3px; padding: 1px 1px; background: rgba(229, 72, 77, 0.25); text-decoration: line-through; text-decoration-color: rgba(220, 38, 38, 0.72); }
[data-ds-dark-theme] .mdstudio-ai-del-word { background: rgba(248, 81, 73, 0.34); text-decoration-color: rgba(255, 123, 114, 0.85); }
.mdstudio-ai-stream-caret { display: inline-block; width: 6px; height: 14px; margin-left: 3px; vertical-align: -2px; border-radius: 2px; background: var(--mdstudio-ui-fg-2); animation: mdstudio-pulse 0.9s ease-in-out infinite; }
@keyframes mdstudio-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
.mdstudio-ai-inline-bar { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 6px; font-family: var(--mdstudio-ui-font-ui); }
.mdstudio-ai-inline-reason { flex: 1; min-width: 0; color: var(--mdstudio-ui-fg-3); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-ai-inline-reason.is-warn { color: var(--mdstudio-ui-warn); font-weight: 500; }
.mdstudio-ai-inline-btns { display: inline-flex; align-items: center; gap: 6px; flex: none; }
.mdstudio-diff-outline-btn { background: var(--mdstudio-ui-card-bg); box-shadow: inset 0 0 0 0.5px var(--mdstudio-ui-border-2); }
.mdstudio-diff-outline-btn:hover:not(:disabled) { background: var(--mdstudio-ui-bg-1); box-shadow: inset 0 0 0 0.5px var(--mdstudio-ui-border-4); }
.mdstudio-modal.mdstudio-skill-modal { width: min(680px, calc(100vw - 32px)); max-width: 680px; max-height: min(84vh, 620px, 100%); padding: 0; gap: 0; display: flex; flex-direction: column; overflow: hidden; }
.mdstudio-skill-head { flex: none; display: flex; align-items: center; gap: 8px; padding: 10px 12px 10px 16px; border-bottom: 0.5px solid var(--mdstudio-ui-border-3); }
.mdstudio-skill-head-title { flex: none; font-size: 13.5px; font-weight: 600; color: var(--mdstudio-ui-fg-1); margin-right: 2px; }
.mdstudio-skill-tabs { flex: 0 1 auto; min-width: 0; display: inline-flex; align-items: center; gap: 2px; overflow-x: auto; scrollbar-width: none; padding: 2px; border-radius: calc(var(--mdstudio-ui-radius-sm) + 2px); background: var(--mdstudio-ui-seg-track); }
.mdstudio-skill-tabs::-webkit-scrollbar { display: none; }
.mdstudio-skill-item { flex: none; display: inline-flex; align-items: center; gap: 5px; max-width: 172px; height: 25px; padding: 0 9px; border: 0; border-radius: var(--mdstudio-ui-radius-sm); background: transparent; color: var(--mdstudio-ui-fg-2); font: inherit; font-size: 12px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: background-color var(--mdstudio-ui-tr), color var(--mdstudio-ui-tr), box-shadow var(--mdstudio-ui-tr); }
.mdstudio-skill-item:hover { color: var(--mdstudio-ui-fg-1); }
.mdstudio-skill-item.is-active { background: var(--mdstudio-ui-seg-thumb); color: var(--mdstudio-ui-fg-1); font-weight: 600; box-shadow: var(--mdstudio-ui-shadow-soft); }
.mdstudio-skill-item.is-draft { border: 0.5px dashed var(--mdstudio-ui-border-2); cursor: default; }
.mdstudio-skill-default-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--mdstudio-ui-brand); flex: none; }
.mdstudio-skill-item-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-skill-item-chip { flex: none; font-size: 10.5px; font-weight: 500; padding: 0 5px; line-height: 16px; border-radius: 999px; background: var(--mdstudio-ui-module); color: var(--mdstudio-ui-fg-2); }
.mdstudio-skill-item-chip.is-draft { color: var(--mdstudio-ui-warn); }
.mdstudio-skill-head-actions { flex: none; display: inline-flex; align-items: center; gap: 6px; margin-left: auto; }
.mdstudio-skill-head .mdstudio-icon-btn { width: 28px; height: 28px; flex: none; }
.mdstudio-skill-main { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding: 12px 16px; }
.mdstudio-skill-builtin-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 12px; border: 0.5px solid var(--mdstudio-ui-border-3); border-radius: var(--mdstudio-ui-radius-md); background: var(--mdstudio-ui-module); }
.mdstudio-skill-builtin-copy { min-width: 0; flex: 1; }
.mdstudio-skill-builtin-title-row { display: flex; align-items: center; gap: 6px; }
.mdstudio-skill-builtin-title { font-size: 13px; font-weight: 600; color: var(--mdstudio-ui-fg-1); }
.mdstudio-skill-builtin-desc { margin-top: 2px; font-size: 11.5px; color: var(--mdstudio-ui-fg-2); line-height: 1.45; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-skill-builtin-actions { display: inline-flex; align-items: center; gap: 6px; flex: none; }
.mdstudio-skill-meta-grid { flex: none; display: grid; grid-template-columns: 196px minmax(0, 1fr); gap: 10px; }
.mdstudio-skill-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.mdstudio-skill-label { font-size: 11.5px; font-weight: 600; color: var(--mdstudio-ui-fg-2); }
.mdstudio-skill-body-head { flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; margin-top: 2px; }
.mdstudio-skill-flags { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
.mdstudio-skill-cm-box, .mdstudio-skill-textarea, .mdstudio-skill-readonly { flex: 1 1 200px; min-height: 140px; border: 0.5px solid var(--mdstudio-ui-border-2); border-radius: var(--mdstudio-ui-radius-md); background: var(--mdstudio-ui-bg-1); overflow: hidden; }
.mdstudio-skill-cm-box { display: flex; flex-direction: column; }
.mdstudio-skill-cm-box .mdstudio-codemirror, .mdstudio-skill-cm-box .cm-editor, .mdstudio-skill-cm-box .cm-scroller { height: 100%; min-height: 0; max-height: none; }
.mdstudio-skill-cm-box .cm-editor { font-size: 13px; }
.mdstudio-skill-cm-box .cm-scroller { line-height: 1.62; }
.mdstudio-skill-cm-box .cm-content { padding: 10px 12px 16px !important; }
.mdstudio-skill-textarea, .mdstudio-skill-readonly { width: 100%; height: 100%; min-height: 160px; margin: 0; padding: 11px 14px; color: var(--mdstudio-ui-fg-1); font-family: var(--mdstudio-ui-font-code); font-size: 12.5px; line-height: 1.65; resize: none; outline: none; overflow-y: auto; white-space: pre-wrap; }
.mdstudio-skill-textarea:focus-visible, .mdstudio-skill-readonly:focus-visible { outline: 2px solid var(--mdstudio-ui-brand); outline-offset: -2px; }
.mdstudio-skill-foot { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 16px 11px; border-top: 0.5px solid var(--mdstudio-ui-border-3); background: var(--mdstudio-ui-bg-1); }
.mdstudio-skill-foot-hint { min-width: 0; color: var(--mdstudio-ui-fg-3); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mdstudio-skill-foot-actions { display: inline-flex; align-items: center; gap: 6px; flex: none; }
/* ------------------------------------------------------------------------- */
/* Responsive container queries (strictly descending width breakpoints)       */
/* ------------------------------------------------------------------------- */
@container mdstudio (min-width: 900px) { .mdstudio-stage:not(.is-desktop) { padding: 14px 16px 40px; } }
@container mdstudio (max-width: 1220px) {
  .mdstudio-body.is-settings .mdstudio-toolbar { gap: 0; padding-inline: 5px; }
  .mdstudio-body.is-settings .mdstudio-tool-sep { margin: 0 2px; }
}
@container mdstudio (max-width: 1140px) {
  .mdstudio-body[data-mdstudio-view="split"] .mdstudio-drawer { position: absolute; top: 0; right: 0; bottom: 0; z-index: ${Z_LAYERS.drawerOverlay}; flex: none; width: min(356px, 100%); box-shadow: var(--mdstudio-ui-shadow-prominent); }
}
@container mdstudio (max-width: 960px) {
  .mdstudio-brand-name, .mdstudio-file-name { display: none; }
  .mdstudio-header { gap: 6px; padding: 0 10px 0 max(10px, var(--dsh-frame-leading-clearance, 0px), var(--mdstudio-host-inset, 0px)); }
  .mdstudio-header-main { gap: 5px; }
  .mdstudio-header-actions { gap: 3px; }
  .mdstudio-title-input { flex: 1 1 80px; min-width: 0; }
  .mdstudio-btn kbd { display: none; }
  .mdstudio-toolbar { gap: 0; padding-inline: 4px; }
  .mdstudio-tool-sep { margin: 0 2px; }
}
@container mdstudio (max-width: 920px) {
  .mdstudio-root[data-mdstudio-immersive="write"][data-mdstudio-host-titlebar] .mdstudio-searchbar, .mdstudio-root[data-mdstudio-immersive="write"][data-mdstudio-host-titlebar] .mdstudio-file-banner { padding-top: calc(max(12px, var(--dsh-frame-chrome-top, 12px)) + var(--mdstudio-immersive-dock-h, 42px)); padding-left: 10px; padding-right: 10px; }
  .mdstudio-root[data-mdstudio-immersive="write"][data-mdstudio-host-titlebar] .mdstudio-file-banner ~ .mdstudio-searchbar { padding-top: 6px; }
  .mdstudio-root[data-mdstudio-immersive="write"][data-mdstudio-host-titlebar] .mdstudio-ai-banner ~ .mdstudio-searchbar, .mdstudio-root[data-mdstudio-immersive="write"][data-mdstudio-host-titlebar] .mdstudio-ai-fallback-stack ~ .mdstudio-searchbar { padding-top: 6px; }
}
@container mdstudio (max-width: 820px) {
  .mdstudio-body:not([data-mdstudio-view="split"]) .mdstudio-drawer { flex: 0 0 308px; width: 308px; }
}
@container mdstudio (max-width: 720px) {
  .mdstudio-focus-btn, .mdstudio-segmented, .mdstudio-brand-badge, .mdstudio-header-divider, .mdstudio-copy-label { display: none; }
  .mdstudio-title-input { flex: 1 1 60px; min-width: 0; padding: 0 6px; }
  .mdstudio-file-name { display: none; }
  .mdstudio-header .mdstudio-mobile-view { display: inline-flex; }
  .mdstudio-header .mdstudio-copy-btn { width: 32px; min-width: 32px; height: 30px; padding: 0; justify-content: center; }
  .mdstudio-root:not([data-mdstudio-immersive="preview"]) .mdstudio-body[data-mdstudio-view="split"] .mdstudio-preview-pane, .mdstudio-root:not([data-mdstudio-immersive="preview"]) .mdstudio-body[data-mdstudio-view="edit"] .mdstudio-preview-pane { display: none; }
  .mdstudio-root:not([data-mdstudio-immersive="preview"]) .mdstudio-body[data-mdstudio-view="split"] .mdstudio-editor-pane, .mdstudio-root:not([data-mdstudio-immersive="preview"]) .mdstudio-body[data-mdstudio-view="edit"] .mdstudio-editor-pane, .mdstudio-body[data-mdstudio-view="preview"] .mdstudio-preview-pane { flex: 1 1 100%; width: 100%; border-right: 0; }
  .mdstudio-preview-head { gap: 4px; padding: 0 8px; }
  .mdstudio-preview-head .mdstudio-preview-meta, .mdstudio-sync-label { display: none; }
  .mdstudio-preview-tools { flex: 1 1 auto; gap: 4px; }
  .mdstudio-sync-btn { width: 30px; flex: none; justify-content: center; gap: 0; padding: 0; }
  .mdstudio-device-btn { padding: 0 6px; white-space: nowrap; }
  .mdstudio-body[data-mdstudio-view] .mdstudio-drawer { position: absolute; inset: 0; z-index: ${Z_LAYERS.drawerOverlay}; flex: none; width: 100%; max-width: none; border-left: 0; box-shadow: none; }
  .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-searchbar, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-file-banner { padding-top: calc(max(12px, var(--dsh-frame-chrome-top, 12px)) + var(--mdstudio-immersive-dock-h, 42px)); padding-left: 10px; padding-right: 10px; }
  .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-file-banner ~ .mdstudio-searchbar { padding-top: 6px; }
  .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-ai-banner ~ .mdstudio-searchbar, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-ai-fallback-stack ~ .mdstudio-searchbar { padding-top: 6px; }
  .mdstudio-toolbar, .mdstudio-body.is-settings .mdstudio-toolbar { padding-right: 26px; }
  .mdstudio-editor-pane:not(.mdstudio-css-workbench)::after { content: ""; position: absolute; top: 0; right: 0; z-index: ${Z_LAYERS.toolbarFade}; width: 28px; height: calc(var(--mdstudio-toolbar-h, 40px) - 1px); pointer-events: none; background: linear-gradient(to right, transparent, var(--mdstudio-ui-bg-base)); }
  .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-editor-pane::after { display: none; }
  .mdstudio-device.is-desktop .mdstudio-device-screen { padding: 20px 16px 40px; }
  .mdstudio-stage { padding: 12px 10px 40px; }
  .mdstudio-device-screen { padding: 20px 16px 32px; }
}
@container mdstudio (max-width: 520px) {
  html[data-platform] .mdstudio-root[data-mdstudio-host-titlebar] .mdstudio-header { gap: 4px; padding-right: 8px; }
  html[data-platform] .mdstudio-root[data-mdstudio-host-titlebar] .mdstudio-header-actions { gap: 2px; }
  html[data-platform] .mdstudio-root[data-mdstudio-host-titlebar] .mdstudio-library-btn { display: none; }
  html[data-platform] .mdstudio-root[data-mdstudio-host-titlebar] .mdstudio-title-input { flex: 1 1 56px; min-width: 48px; padding: 0 4px; }
  @media (pointer: fine) {
    html[data-platform] .mdstudio-root[data-mdstudio-host-titlebar] .mdstudio-header .mdstudio-icon-btn { width: 28px; height: 28px; }
    html[data-platform] .mdstudio-root[data-mdstudio-host-titlebar] .mdstudio-header .mdstudio-copy-btn { width: 28px; min-width: 28px; height: 28px; margin-left: 0; }
  }
}
@container mdstudio-editor (max-width: 476px) {
  .mdstudio-toolbar { gap: 0; padding-inline: 5px; }
  .mdstudio-tool-sep { margin: 0 2px; }
  .mdstudio-skill-toolbar-label { display: none; }
}
@container mdstudio-editor (max-width: 410px) {
  .mdstudio-toolbar { padding-inline: 3px; }
  .mdstudio-tool { min-width: 23px; padding: 0 3px; }
  .mdstudio-format-trigger, .mdstudio-skill-toolbar-trigger { gap: 2px; padding: 0 5px; }
  .mdstudio-tool-sep { margin: 0 1px; }
}
/* ------------------------------------------------------------------------- */
/* Narrow viewport modals & standalone mobile chrome                          */
/* ------------------------------------------------------------------------- */
@media (max-width: 720px) {
  html:not([data-platform]) .mdstudio-root { --mdstudio-toolbar-h: 50px; }
  html:not([data-platform]) .mdstudio-header { height: 56px; }
  html:not([data-platform]) .mdstudio-header .mdstudio-copy-btn { width: 44px; min-width: 44px; height: 44px; padding: 0; border-radius: 12px; justify-content: center; }
  html:not([data-platform]) .mdstudio-header .mdstudio-icon-btn { width: 44px; height: 44px; }
  html:not([data-platform]) .mdstudio-header .mdstudio-btn, html:not([data-platform]) .mdstudio-header .mdstudio-dsh-btn { min-height: 44px; }
  html:not([data-platform]) .mdstudio-toolbar { height: auto; min-height: 50px; }
  html:not([data-platform]) .mdstudio-editor-pane:not(.mdstudio-css-workbench)::after { height: 49px; }
  html:not([data-platform]) .mdstudio-toolbar button { min-width: 44px; min-height: 44px; }
  html:not([data-platform]) .mdstudio-css-workbench .mdstudio-css-back-btn, html:not([data-platform]) .mdstudio-css-workbench .mdstudio-css-btn, html:not([data-platform]) .mdstudio-css-workbench button.mdstudio-custom-chip, html:not([data-platform]) .mdstudio-css-workbench .mdstudio-custom-add-btn { min-height: 44px; }
  .mdstudio-conflict-row { flex-direction: column; align-items: stretch; gap: 8px; }
  .mdstudio-conflict-copy { width: 100%; }
  .mdstudio-conflict-seg { align-self: flex-start; }
  .mdstudio-library-head { flex-wrap: wrap; padding: 10px 12px; gap: 8px; }
  .mdstudio-workspace-toolbar { gap: 6px; padding: 10px 10px; }
  .mdstudio-library-seg { margin-right: auto; }
  .mdstudio-workspace-loc { flex: 1 1 80px; min-width: 0; max-width: none; margin-right: 0; }
  .mdstudio-library-search, .mdstudio-library-search-wrap, .mdstudio-workspace-search, .mdstudio-workspace-search-wrap { flex: 1 1 100%; width: 100%; order: 2; }
  .mdstudio-library-row:not(.is-trash-row) .mdstudio-library-meta { display: none; }
  .mdstudio-library-row:not(.is-trash-row) .mdstudio-library-row-actions { position: static; transform: none; opacity: 1; pointer-events: auto; }
  .mdstudio-fallback-modal:not(.is-headless) { padding: 18px 16px 20px; }
  .mdstudio-modal-scrim { padding: max(16px, var(--dsh-frame-overlay-top, 16px)) 16px 16px; }
  .mdstudio-workspace-actions { opacity: 1; }
  .mdstudio-skill-foot-hint { display: none; }
  .mdstudio-skill-head { flex-wrap: wrap; padding: 10px 12px; gap: 6px; }
  .mdstudio-skill-tabs { order: 2; width: 100%; flex: 1 1 100%; }
  .mdstudio-skill-builtin-head { flex-direction: column; align-items: stretch; }
  .mdstudio-skill-builtin-copy { width: 100%; max-width: 100%; }
  .mdstudio-skill-builtin-title-row { flex-wrap: wrap; }
  .mdstudio-skill-builtin-desc { white-space: normal; }
  .mdstudio-skill-meta-grid { grid-template-columns: 1fr; }
}
/* ------------------------------------------------------------------------- */
/* Touch accessibility & reduced motion (always AFTER width breakpoints)      */
/* ------------------------------------------------------------------------- */
@media (pointer: coarse) {
  .mdstudio-root { --mdstudio-toolbar-h: 50px; --mdstudio-immersive-dock-h: 56px; --mdstudio-immersive-dock-w: 276px; }
  .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-searchbar, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-file-banner { padding-top: calc(max(12px, var(--dsh-frame-chrome-top, 12px)) + var(--mdstudio-immersive-dock-h, 56px)); padding-left: 10px; padding-right: 10px; }
  .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-file-banner ~ .mdstudio-searchbar, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-ai-banner ~ .mdstudio-searchbar, .mdstudio-root[data-mdstudio-immersive="write"] .mdstudio-ai-fallback-stack ~ .mdstudio-searchbar { padding-top: 6px; }
  .mdstudio-toolbar { height: auto; min-height: 50px; padding-top: 2px; padding-bottom: 2px; }
  .mdstudio-menu-item, .mdstudio-drop-item { min-height: 44px; padding: 11px 10px; }
  .mdstudio-header .mdstudio-icon-btn, .mdstudio-header .mdstudio-copy-btn, .mdstudio-toolbar button, .mdstudio-drawer .mdstudio-icon-btn, .mdstudio-modal .mdstudio-icon-btn, .mdstudio-preview-head .mdstudio-device-btn, .mdstudio-preview-head .mdstudio-sync-btn, .mdstudio-drawer-tab, .mdstudio-capsule-seg, .mdstudio-capsule-step, .mdstudio-library-tab, button.mdstudio-skill-item, .mdstudio-css-workbench .mdstudio-css-back-btn, .mdstudio-css-workbench .mdstudio-css-btn, .mdstudio-css-workbench button.mdstudio-custom-chip, .mdstudio-css-workbench .mdstudio-custom-add-btn { min-height: 44px; min-width: 44px; }
  .mdstudio-header .mdstudio-copy-btn { width: auto; height: auto; }
  .mdstudio-library-tail { min-width: 44px; }
  .mdstudio-immersive-mode, .mdstudio-immersive-exit { min-height: 36px; padding: 0 13px; }
  .mdstudio-preset { width: 28px; height: 28px; }
  .mdstudio-theme-card-edit { width: 32px; height: 32px; }
  .mdstudio-theme-card-wrap > .mdstudio-theme-card .mdstudio-theme-name { padding-right: 36px; }
  .mdstudio-skill-split.is-floating { height: 38px; }
  .mdstudio-skill-run-btn { min-height: 32px; }
  .mdstudio-skill-caret-btn { min-width: 28px; width: 28px; min-height: 32px; }
  .mdstudio-switch { width: 44px; height: 26px; border-radius: 13px; }
  .mdstudio-switch-thumb { width: 22px; height: 22px; }
  .mdstudio-switch.is-on .mdstudio-switch-thumb { transform: translateX(18px); }
  .mdstudio-modal-close, .mdstudio-search-close { min-width: 36px; min-height: 36px; }
  .mdstudio-searchbar .mdstudio-search-btn { min-height: 36px; }
  .mdstudio-workspace-caret { min-width: 24px; min-height: 24px; justify-content: center; }
  .mdstudio-preview-head { height: auto; min-height: 52px; padding-top: 4px; padding-bottom: 4px; }
  .mdstudio-capsule-track { height: auto; min-height: 50px; grid-template-columns: repeat(4, minmax(44px, 1fr)); border-radius: 14px; }
  .mdstudio-capsule-track.is-stepper { grid-template-columns: 44px repeat(4, minmax(40px, 1fr)) 44px; }
  .mdstudio-capsule-track.is-stepper .mdstudio-capsule-seg { min-width: 40px; }
}
@media (prefers-reduced-motion: reduce) {
  .mdstudio-root *, .mdstudio-root *::before, .mdstudio-root *::after, .mdstudio-modal *, .mdstudio-modal *::before, .mdstudio-modal *::after, .mdstudio-menu *, .mdstudio-menu *::before, .mdstudio-menu *::after { transition-duration: 0ms !important; animation-duration: 0ms !important; }
  .mdstudio-spinner, .mdstudio-ai-stream-caret { animation: none !important; }
}`;
