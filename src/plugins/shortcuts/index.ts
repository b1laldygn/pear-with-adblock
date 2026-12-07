import { t } from '@/i18n';
import { createPlugin } from '@/utils';

import { onConfigChange as onMainConfigChange, onMainLoad } from './main';
import { onMenu } from './menu';
import {
  onConfigChange as onRendererConfigChange,
  onRendererLoad,
  onRendererUnload,
} from './renderer';

export type ShortcutMappingType = {
  previous: string;
  playPause: string;
  next: string;
  forward: string;
  backward: string;
  shuffle: string;
  repeat: string;
};
export type ShortcutsPluginConfig = {
  enabled: boolean;
  overrideMediaKeys: boolean;
  global: ShortcutMappingType;
  local: ShortcutMappingType;
};

export default createPlugin({
  name: () => t('plugins.shortcuts.name'),
  description: () => t('plugins.shortcuts.description'),
  restartNeeded: false,
  config: {
    enabled: true,
    overrideMediaKeys: false,
    global: {
      previous: '',
      playPause: '',
      next: '',
      forward: '',
      backward: '',
      shuffle: '',
      repeat: '',
    },
    local: {
      previous: 'CommandOrControl+Left',
      playPause: '',
      next: 'CommandOrControl+Right',
      forward: 'CommandOrControl+Up',
      backward: 'CommandOrControl+Down',
      shuffle: 'Return',
      repeat: 'CommandOrControl+Return',
    },
  } as ShortcutsPluginConfig,
  menu: onMenu,

  backend: {
    start: onMainLoad,
    onConfigChange: onMainConfigChange,
  },
  renderer: {
    start: onRendererLoad,
    onConfigChange: onRendererConfigChange,
    stop: onRendererUnload,
  },
});
