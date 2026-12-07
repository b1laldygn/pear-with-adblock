import { test, expect } from '@playwright/test';

import { matchesAccelerator } from './renderer';

const keyEvent = (
  key: string,
  mods: {
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
    shiftKey?: boolean;
  } = {},
) => ({
  key,
  ctrlKey: mods.ctrlKey ?? false,
  metaKey: mods.metaKey ?? false,
  altKey: mods.altKey ?? false,
  shiftKey: mods.shiftKey ?? false,
});

test('matches default arrow shortcuts with Ctrl', () => {
  expect(
    matchesAccelerator(
      keyEvent('ArrowLeft', { ctrlKey: true }),
      'CommandOrControl+Left',
    ),
  ).toBe(true);
  expect(
    matchesAccelerator(
      keyEvent('ArrowRight', { ctrlKey: true }),
      'CommandOrControl+Right',
    ),
  ).toBe(true);
  expect(
    matchesAccelerator(
      keyEvent('ArrowUp', { ctrlKey: true }),
      'CommandOrControl+Up',
    ),
  ).toBe(true);
  expect(
    matchesAccelerator(
      keyEvent('ArrowDown', { ctrlKey: true }),
      'CommandOrControl+Down',
    ),
  ).toBe(true);
});

test('does not match arrow shortcuts without Ctrl', () => {
  expect(
    matchesAccelerator(keyEvent('ArrowLeft'), 'CommandOrControl+Left'),
  ).toBe(false);
  expect(
    matchesAccelerator(
      keyEvent('ArrowRight', { ctrlKey: true, shiftKey: true }),
      'CommandOrControl+Right',
    ),
  ).toBe(false);
});

test('distinguishes Enter (shuffle) from Ctrl+Enter (repeat)', () => {
  expect(matchesAccelerator(keyEvent('Enter'), 'Return')).toBe(true);
  expect(
    matchesAccelerator(keyEvent('Enter', { ctrlKey: true }), 'Return'),
  ).toBe(false);

  expect(
    matchesAccelerator(
      keyEvent('Enter', { ctrlKey: true }),
      'CommandOrControl+Return',
    ),
  ).toBe(true);
  expect(matchesAccelerator(keyEvent('Enter'), 'CommandOrControl+Return')).toBe(
    false,
  );
});
