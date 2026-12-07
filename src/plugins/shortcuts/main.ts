import { globalShortcut } from 'electron';
import is from 'electron-is';

import { getSongControls } from '@/providers/song-controls';

import { registerMPRIS } from './mpris';

import type { ShortcutMappingType, ShortcutsPluginConfig } from './index';
import type { BackendContext } from '@/types/contexts';

const SEEK_STEP_SECONDS = 5;

let registeredGlobalShortcuts: string[] = [];
let actionHandlers: Record<keyof ShortcutMappingType, () => void> | null = null;

function _registerGlobalShortcut(shortcut: string, action: () => void) {
  if (globalShortcut.register(shortcut, action)) {
    registeredGlobalShortcuts.push(shortcut);
  }
}

function unregisterAllPluginGlobalShortcuts() {
  for (const shortcut of registeredGlobalShortcuts) {
    globalShortcut.unregister(shortcut);
  }
  registeredGlobalShortcuts = [];
}

function registerGlobalShortcuts(config: ShortcutsPluginConfig) {
  if (!actionHandlers) return;

  unregisterAllPluginGlobalShortcuts();

  if (config.overrideMediaKeys) {
    _registerGlobalShortcut('MediaPlayPause', actionHandlers.playPause);
    _registerGlobalShortcut('MediaNextTrack', actionHandlers.next);
    _registerGlobalShortcut('MediaPreviousTrack', actionHandlers.previous);
  }

  for (const [action, accelerator] of Object.entries(config.global ?? {})) {
    if (!accelerator) continue;

    const actionCallback = actionHandlers[action as keyof ShortcutMappingType];
    if (typeof actionCallback !== 'function') {
      console.warn('Invalid action', action);
      continue;
    }

    console.debug(`Registering global shortcut ${accelerator}: ${action}`);
    _registerGlobalShortcut(accelerator, actionCallback);
  }
}

export const onMainLoad = async ({
  getConfig,
  window,
  ipc,
}: BackendContext<ShortcutsPluginConfig>) => {
  const config = await getConfig();

  const songControls = getSongControls(window);
  actionHandlers = {
    previous: () => songControls.previous(),
    playPause: () => songControls.playPause(),
    next: () => songControls.next(),
    forward: () => songControls.goForward(SEEK_STEP_SECONDS),
    backward: () => songControls.goBack(SEEK_STEP_SECONDS),
    shuffle: () => songControls.shuffle(),
    repeat: () => songControls.switchRepeat(1),
  };

  ipc.on('shortcuts:trigger-action', (action: keyof ShortcutMappingType) => {
    actionHandlers?.[action]?.();
  });

  if (is.linux()) {
    registerMPRIS(window);
  }

  registerGlobalShortcuts(config);
};

export const onConfigChange = (newConfig: ShortcutsPluginConfig) => {
  registerGlobalShortcuts(newConfig);
};
