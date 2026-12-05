import type * as ReactNamespace from 'react';
import type { ReactNode } from 'react';
import type { AiReviewSession } from '../application/use-writing-skills';
import type { WritingSkill } from '../domain/writing-skills';
import type { EditorInlineBlock } from '../domain/editor-types';
import type { DshMenuEntry } from '../types/dsh-primitives';
import { PORTALED_MENU_SELECTOR } from './selection-bubble';
import { toMenuShortcut } from './shortcut-model';
import type { UiKit } from './ui-kit';

export interface SkillSplitTriggerProps {
  React: typeof ReactNamespace;
  t: (key: string) => string;
  ui: UiKit;
  modKey: string;
  skills: readonly WritingSkill[];
  activeSkill: WritingSkill;
  style?: ReactNamespace.CSSProperties;
  onRun: (skill?: WritingSkill) => void;
}

const MANAGE_MENU_ID = '__manage_skills__';

function toSkillMenuItem(
  React: typeof ReactNamespace,
  icons: UiKit,
  skill: WritingSkill,
  activeSkillId: string,
  modKey: string,
  disabled: boolean,
): DshMenuEntry {
  return {
    id: skill.id,
    label: skill.name,
    disabled,
    icon: React.createElement(icons.Icon, { name: 'sparkles', size: 14 }),
    shortcut: !disabled && skill.id === activeSkillId ? toMenuShortcut([modKey, 'J']) : undefined,
  };
}

function buildSkillMenuItems(
  React: typeof ReactNamespace,
  icons: UiKit,
  t: (key: string) => string,
  skills: readonly WritingSkill[],
  activeSkillId: string,
  modKey: string,
  hasSelection: boolean,
  includeManage: boolean,
): DshMenuEntry[] {
  const h = React.createElement;
  const items: DshMenuEntry[] = [];
  if (hasSelection) {
    for (const skill of skills) items.push(toSkillMenuItem(React, icons, skill, activeSkillId, modKey, false));
  } else {
    const cursorReady = skills.filter((item) => Boolean(item.allowEmptySelection));
    const selectionOnly = skills.filter((item) => !item.allowEmptySelection);
    if (cursorReady.length) {
      items.push({ type: 'label', id: 'grp-skill-cursor', text: t('ai.cursorGroup') });
      for (const skill of cursorReady) items.push(toSkillMenuItem(React, icons, skill, activeSkillId, modKey, false));
    }
    if (selectionOnly.length) {
      if (cursorReady.length) items.push({ type: 'separator', id: 'sep-skill-groups' });
      items.push({ type: 'label', id: 'grp-skill-selection', text: t('ai.selectionGroup') });
      for (const skill of selectionOnly) items.push(toSkillMenuItem(React, icons, skill, activeSkillId, modKey, true));
    }
  }
  if (includeManage) {
    items.push({ type: 'separator', id: 'sep-skills-manage' });
    items.push({
      id: MANAGE_MENU_ID,
      label: t('ai.manageSkills'),
      icon: h(icons.Icon, { name: 'filePlus', size: 14 }),
    });
  }
  return items;
}

interface SkillDropdownConfig {
  React: typeof ReactNamespace;
  t: (key: string) => string;
  icons: UiKit;
  modKey: string;
  skills: readonly WritingSkill[];
  activeSkill: WritingSkill;
  open: boolean;
  hasSelection: boolean;
  className: string;
  anchor: ReactNamespace.ReactElement;
  onClose: () => void;
  onRun: (skill?: WritingSkill) => void;
  onOpenManager?: () => void;
}

function renderSkillMenu(cfg: SkillDropdownConfig): ReactNode {
  const h = cfg.React.createElement;
  const items = cfg.open
    ? buildSkillMenuItems(
        cfg.React,
        cfg.icons,
        cfg.t,
        cfg.skills,
        cfg.activeSkill.id,
        cfg.modKey,
        cfg.hasSelection,
        Boolean(cfg.onOpenManager),
      )
    : [];
  const activeSelectable = cfg.hasSelection || Boolean(cfg.activeSkill.allowEmptySelection);
  return h(cfg.icons.Menu, {
    open: cfg.open,
    align: 'start',
    side: 'bottom',
    portal: true,
    autoFocus: true,
    selection: 'check',
    selectedIds: activeSelectable ? [cfg.activeSkill.id] : [],
    className: cfg.className,
    listClassName: 'mdstudio-skill-menu-list',
    ariaLabel: cfg.t(cfg.onOpenManager ? 'ai.switchSkill' : 'ai.switchSkillOnly'),
    items,
    onSelect: function (id: string) {
      cfg.onClose();
      if (id === MANAGE_MENU_ID) {
        cfg.onOpenManager?.();
        return;
      }
      const chosen = cfg.skills.find((item) => item.id === id);
      if (chosen) cfg.onRun(chosen);
    },
    onClose: cfg.onClose,
    anchor: cfg.anchor,
  });
}

export interface ToolbarSkillMenuProps {
  React: typeof ReactNamespace;
  t: (key: string) => string;
  ui: UiKit;
  modKey: string;
  skills: readonly WritingSkill[];
  activeSkill: WritingSkill;
  busy: boolean;
  hasSelection: () => boolean;
  onRun: (skill?: WritingSkill) => void;
  onOpenManager: () => void;
  onOpen?: () => void;
}

export function ToolbarSkillMenu(props: ToolbarSkillMenuProps): ReactNode {
  const h = props.React.createElement;
  const t = props.t;
  const icons = props.ui;
  const [menuState, setMenuState] = props.React.useState<{ hasSelection: boolean } | null>(null);
  if (props.busy && menuState !== null) setMenuState(null);
  const isOpen = menuState !== null && !props.busy;

  return renderSkillMenu({
    React: props.React,
    t,
    icons,
    modKey: props.modKey,
    skills: props.skills,
    activeSkill: props.activeSkill,
    open: isOpen,
    hasSelection: Boolean(menuState?.hasSelection),
    className: 'mdstudio-skill-toolbar-wrap',
    onClose: function () {
      setMenuState(null);
    },
    onRun: props.onRun,
    onOpenManager: props.onOpenManager,
    anchor: h(icons.Tooltip, {
      label: t('ai.switchSkill'),
      side: 'bottom',
      disabled: isOpen || props.busy,
      children: h(
        'button',
        {
          type: 'button',
          className: 'mdstudio-tool mdstudio-skill-toolbar-trigger' + (isOpen ? ' is-active' : ''),
          disabled: props.busy,
          title: t('ai.switchSkill'),
          'aria-label': t('ai.switchSkill'),
          'aria-haspopup': 'menu',
          'aria-expanded': isOpen,
          onClick: function () {
            if (!isOpen) {
              props.onOpen?.();
              setMenuState({ hasSelection: props.hasSelection() });
            } else {
              setMenuState(null);
            }
          },
        },
        h(icons.Icon, { name: 'sparkles', size: 14 }),
        h('span', { className: 'mdstudio-tool-text mdstudio-skill-toolbar-label' }, t('toolbar.skills')),
        h(
          'span',
          { className: 'mdstudio-heading-caret', 'aria-hidden': 'true' },
          h(icons.Icon, { name: 'chevronDown', size: 12 }),
        ),
      ),
    }),
  });
}

export function SkillSplitTrigger(props: SkillSplitTriggerProps): ReactNode {
  const h = props.React.createElement;
  const t = props.t;
  const icons = props.ui;
  const [open, setOpen] = props.React.useState(false);
  const runHint = props.activeSkill.name + ' · ' + props.modKey + 'J';

  const runBtn = h(
    'button',
    {
      type: 'button',
      className: 'mdstudio-tool mdstudio-skill-run-btn',
      'aria-label': runHint,
      onClick: function () {
        props.onRun(props.activeSkill);
      },
    },
    h(icons.Icon, { name: 'sparkles', size: 14 }),
    h(
      'span',
      { className: 'mdstudio-tool-text mdstudio-skill-run-label', title: props.activeSkill.name },
      props.activeSkill.name,
    ),
  );

  const caretBtn = h(
    'button',
    {
      type: 'button',
      className: 'mdstudio-tool mdstudio-skill-caret-btn' + (open ? ' is-active' : ''),
      'aria-label': t('ai.switchSkillOnly'),
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      onClick: function () {
        setOpen(!open);
      },
    },
    h(
      'span',
      { className: 'mdstudio-heading-caret', 'aria-hidden': 'true' },
      h(icons.Icon, { name: 'chevronDown', size: 12 }),
    ),
  );

  const hasMultipleSkills = props.skills.length > 1;
  if (!hasMultipleSkills && open) setOpen(false);

  return h(
    'div',
    {
      className: 'mdstudio-skill-split is-floating',
      style: props.style,
      onMouseDown: function (event: ReactNamespace.MouseEvent<HTMLDivElement>) {
        const target = event.target as Element | null;
        if (target && typeof target.closest === 'function' && target.closest(PORTALED_MENU_SELECTOR)) return;
        event.preventDefault();
      },
    },
    runBtn,
    hasMultipleSkills
      ? renderSkillMenu({
          React: props.React,
          t,
          icons,
          modKey: props.modKey,
          skills: props.skills,
          activeSkill: props.activeSkill,
          open,
          hasSelection: true,
          className: 'mdstudio-skill-menu-anchor',
          anchor: caretBtn,
          onClose: function () {
            setOpen(false);
          },
          onRun: props.onRun,
        })
      : null,
  );
}

export interface AiReviewHeaderProps {
  React: typeof ReactNamespace;
  t: (key: string) => string;
  ui: UiKit;
  session: AiReviewSession | null;
  useCodeMirror: boolean;
  inlineBlocks: readonly EditorInlineBlock[];
  onCancel: () => void;
  onRetry: () => void;
}

function renderDiffSpanList(
  h: typeof ReactNamespace.createElement,
  parts: readonly { text: string; changed?: boolean }[] | undefined,
  fallbackText: string,
  changedCls: string,
): ReactNode {
  if (!parts || !parts.length) return fallbackText;
  return parts.map(function (part, idx) {
    return part.changed ? h('span', { key: idx, className: changedCls }, part.text) : part.text;
  });
}

function renderFallbackBlocks(
  React: typeof ReactNamespace,
  icons: UiKit,
  blocks: readonly EditorInlineBlock[],
): ReactNode {
  const h = React.createElement;
  if (!blocks.length) return null;
  return h(
    'div',
    { className: 'mdstudio-ai-fallback-stack' },
    blocks.map(function (item) {
      const isInsert = item.from === item.to && item.status !== 'error';
      return h(
        'div',
        {
          key: item.id,
          className: 'mdstudio-ai-fallback-diff',
          'data-mdstudio-ai-patch': item.id,
        },
        item.delParts && item.delParts.length
          ? h(
              'div',
              { className: 'mdstudio-ai-fallback-del' },
              renderDiffSpanList(h, item.delParts, '', 'mdstudio-ai-del-word'),
            )
          : null,
        h(
          'div',
          {
            className: 'mdstudio-ai-inline-card is-' + item.status + (isInsert ? ' is-insert' : ''),
            role: 'region',
            'aria-label': item.ariaLabel,
          },
          h(
            'div',
            { className: 'mdstudio-ai-inline-prose' },
            item.status === 'ready'
              ? renderDiffSpanList(h, item.addParts, item.text, 'mdstudio-ai-add-word')
              : item.text,
          ),
          h(
            'div',
            { className: 'mdstudio-ai-inline-bar' },
            item.warning
              ? h('span', { className: 'mdstudio-ai-inline-reason is-warn', title: item.warning }, item.warning)
              : null,
            h(
              'div',
              { className: 'mdstudio-ai-inline-btns' },
              h(
                icons.Button,
                { variant: 'outline', size: 'sm', className: 'mdstudio-diff-outline-btn', onClick: item.onSecondary },
                item.secondaryLabel,
              ),
              item.status === 'error' && item.retryLabel && item.onRetry
                ? h(
                    icons.Button,
                    { variant: 'outline', size: 'sm', className: 'mdstudio-diff-outline-btn', onClick: item.onRetry },
                    item.retryLabel,
                  )
                : null,
              item.status === 'ready'
                ? h(icons.Button, { variant: 'primary', size: 'sm', onClick: item.onPrimary }, item.primaryLabel)
                : null,
            ),
          ),
        ),
      );
    }),
  );
}

export function AiReviewOverlay(props: AiReviewHeaderProps): ReactNode {
  const h = props.React.createElement;
  const t = props.t;
  const icons = props.ui;
  const session = props.session;
  if (!session) return null;

  const showErrorBanner = session.status === 'error' && !props.useCodeMirror;

  return h(
    props.React.Fragment,
    null,
    showErrorBanner
      ? h(
          'div',
          { className: 'mdstudio-ai-banner', role: 'alert' },
          h(
            'div',
            { className: 'mdstudio-ai-banner-main' },
            h(icons.StateDot, { state: 'error', size: 7 }),
            h('span', { className: 'mdstudio-ai-banner-title', title: session.error }, session.error),
          ),
          h(
            'div',
            { className: 'mdstudio-ai-banner-actions' },
            h(icons.Button, { variant: 'outline', size: 'sm', onClick: props.onRetry }, t('ai.retry')),
            h(icons.Button, { variant: 'outline', size: 'sm', onClick: props.onCancel }, t('ai.exitReview')),
          ),
        )
      : null,
    !props.useCodeMirror ? renderFallbackBlocks(props.React, icons, props.inlineBlocks) : null,
  );
}
