import prompt, { type KeybindOptions } from 'custom-electron-prompt';

import { t } from '@/i18n';
import promptOptions from '@/providers/prompt-options';

import type { ShortcutMappingType, ShortcutsPluginConfig } from './index';
import type { MenuTemplate } from '@/menu';
import type { MenuContext } from '@/types/contexts';
import type { BrowserWindow } from 'electron';

export const onMenu = async ({
  window,
  getConfig,
  setConfig,
}: MenuContext<ShortcutsPluginConfig>): Promise<MenuTemplate> => {
  const config = await getConfig();

  /**
   * Helper function for keybind prompt
   */
  const kb = (
    label_: string,
    value_: keyof ShortcutMappingType,
    default_?: string,
  ): KeybindOptions => ({ value: value_, label: label_, default: default_ });

  async function promptKeybind(scope: 'local' | 'global', win: BrowserWindow) {
    const currentConfig = await getConfig();
    const currentMapping = currentConfig[scope];

    const titleKey =
      scope === 'local'
        ? 'plugins.shortcuts.prompt.local-keybind.title'
        : 'plugins.shortcuts.prompt.keybind.title';
    const labelKey =
      scope === 'local'
        ? 'plugins.shortcuts.prompt.local-keybind.label'
        : 'plugins.shortcuts.prompt.keybind.label';

    const output = await prompt(
      {
        title: t(titleKey),
        label: t(labelKey),
        type: 'keybind',
        keybindOptions: [
          kb(
            t('plugins.shortcuts.prompt.keybind.keybind-options.previous'),
            'previous',
            currentMapping?.previous,
          ),
          kb(
            t('plugins.shortcuts.prompt.keybind.keybind-options.play-pause'),
            'playPause',
            currentMapping?.playPause,
          ),
          kb(
            t('plugins.shortcuts.prompt.keybind.keybind-options.next'),
            'next',
            currentMapping?.next,
          ),
          kb(
            t('plugins.shortcuts.prompt.keybind.keybind-options.forward'),
            'forward',
            currentMapping?.forward,
          ),
          kb(
            t('plugins.shortcuts.prompt.keybind.keybind-options.backward'),
            'backward',
            currentMapping?.backward,
          ),
          kb(
            t('plugins.shortcuts.prompt.keybind.keybind-options.shuffle'),
            'shuffle',
            currentMapping?.shuffle,
          ),
          kb(
            t('plugins.shortcuts.prompt.keybind.keybind-options.repeat'),
            'repeat',
            currentMapping?.repeat,
          ),
        ],
        height: 460,
        ...promptOptions(),
      },
      win,
    );

    if (output) {
      const updatedMapping = { ...currentMapping };

      for (const { value, accelerator } of output) {
        updatedMapping[value as keyof ShortcutMappingType] = accelerator;
      }

      await setConfig({ [scope]: updatedMapping });
    }
    // Else -> pressed cancel
  }

  return [
    {
      label: t('plugins.shortcuts.menu.set-local-keybinds'),
      click: () => promptKeybind('local', window),
    },
    {
      label: t('plugins.shortcuts.menu.set-keybinds'),
      click: () => promptKeybind('global', window),
    },
    {
      label: t('plugins.shortcuts.menu.override-media-keys'),
      type: 'checkbox',
      checked: config.overrideMediaKeys,
      click: (item) => setConfig({ overrideMediaKeys: item.checked }),
    },
  ];
};
