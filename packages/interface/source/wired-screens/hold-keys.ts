import type { ScreenKeyboard } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import { findScreenKey, SCREEN_KEYS } from './key-names.ts';

const MILLISECONDS_BEFORE_REPEAT = 400;
const MILLISECONDS_BETWEEN_REPEATS = 100;

const isTyping = (): boolean => document.activeElement?.matches('input, textarea, [contenteditable]') ?? false;

const swallow = (event: Event): void => {
  event.preventDefault();
  event.stopImmediatePropagation();
};

export const holdKeys = (keyboard: () => ScreenKeyboard, onAnswer: (input: string) => void) => {
  const [heldKeys, setHeldKeys] = createSignal<readonly number[]>([]);
  const controller = new AbortController();
  let timer = 0;

  const repeat = (input: string, delay: number): void => {
    timer = window.setTimeout(() => {
      onAnswer(input);
      repeat(input, MILLISECONDS_BETWEEN_REPEATS);
    }, delay);
  };
  const release = (): void => {
    clearTimeout(timer);
    setHeldKeys([]);
  };
  const press = (key: number): void => {
    const { input } = SCREEN_KEYS.get(key) ?? {};
    if (!input) return;
    release();
    setHeldKeys([key]);
    onAnswer(input);
    if (keyboard().isRepeating) repeat(input, MILLISECONDS_BEFORE_REPEAT);
  };
  const takeKey = (event: KeyboardEvent): void => {
    const hasShortcut = event.ctrlKey || event.metaKey || event.altKey;
    const key = isTyping() || hasShortcut ? undefined : findScreenKey(keyboard(), event);
    if (key === undefined) return;
    swallow(event);
    if (!event.repeat) press(key);
  };

  window.addEventListener('keydown', takeKey, { capture: true, signal: controller.signal });
  for (const type of ['keyup', 'pointerup', 'blur']) {
    window.addEventListener(type, release, { signal: controller.signal });
  }
  onCleanup(() => {
    controller.abort();
    release();
  });
  return { heldKeys, press };
};
