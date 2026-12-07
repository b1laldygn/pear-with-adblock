import type { ShortcutMappingType, ShortcutsPluginConfig } from './index';
import type { RendererContext } from '@/types/contexts';

const KEY_ALIASES: Record<string, string> = {
  left: 'arrowleft',
  right: 'arrowright',
  up: 'arrowup',
  down: 'arrowdown',
  return: 'enter',
  space: ' ',
  esc: 'escape',
  plus: '+',
};

const REPEAT_IGNORED_ACTIONS = new Set<keyof ShortcutMappingType>([
  'previous',
  'playPause',
  'next',
  'shuffle',
  'repeat',
]);

const isMac =
  typeof navigator !== 'undefined' && navigator.userAgent.includes('Mac');

let localShortcuts: Partial<ShortcutMappingType> = {};
let keydownListener: ((event: KeyboardEvent) => void) | null = null;

function isEditableTarget(event: KeyboardEvent): boolean {
  for (const target of event.composedPath()) {
    if (!(target instanceof HTMLElement)) continue;

    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement ||
      target.isContentEditable
    ) {
      return true;
    }
  }

  return false;
}

export function matchesAccelerator(
  event: Pick<
    KeyboardEvent,
    'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'
  >,
  accelerator: string,
): boolean {
  const parts = accelerator
    .split('+')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);

  if (parts.length === 0) return false;

  const keyPart = parts.pop()!;
  let expectCtrl = false;
  let expectMeta = false;
  let expectAlt = false;
  let expectShift = false;

  for (const mod of parts) {
    switch (mod) {
      case 'commandorcontrol':
      case 'cmdorctrl':
        if (isMac) {
          expectMeta = true;
        } else {
          expectCtrl = true;
        }
        break;
      case 'control':
      case 'ctrl':
        expectCtrl = true;
        break;
      case 'command':
      case 'cmd':
      case 'super':
      case 'meta':
        expectMeta = true;
        break;
      case 'alt':
      case 'option':
        expectAlt = true;
        break;
      case 'shift':
        expectShift = true;
        break;
      default:
        return false;
    }
  }

  if (
    event.ctrlKey !== expectCtrl ||
    event.metaKey !== expectMeta ||
    event.altKey !== expectAlt ||
    event.shiftKey !== expectShift
  ) {
    return false;
  }

  const expectedKey = KEY_ALIASES[keyPart] ?? keyPart;
  return event.key.toLowerCase() === expectedKey;
}

export const onRendererLoad = async ({
  getConfig,
  ipc,
}: RendererContext<ShortcutsPluginConfig>) => {
  const config = await getConfig();
  localShortcuts = config.local ?? {};

  onRendererUnload();

  keydownListener = (event: KeyboardEvent) => {
    if (isEditableTarget(event)) return;

    for (const [actionKey, accelerator] of Object.entries(localShortcuts)) {
      if (!accelerator) continue;

      const action = actionKey as keyof ShortcutMappingType;
      if (event.repeat && REPEAT_IGNORED_ACTIONS.has(action)) {
        continue;
      }

      if (matchesAccelerator(event, accelerator)) {
        event.preventDefault();
        event.stopPropagation();
        ipc.send('shortcuts:trigger-action', action);
        return;
      }
    }
  };

  window.addEventListener('keydown', keydownListener, true);
};

export const onConfigChange = (newConfig: ShortcutsPluginConfig) => {
  localShortcuts = newConfig.local ?? {};
};

export const onRendererUnload = () => {
  if (keydownListener) {
    window.removeEventListener('keydown', keydownListener, true);
    keydownListener = null;
  }
};
