import type { ScreenKeyboard } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import { findScreenKey, SCREEN_KEYS } from './key-names.ts';

const MILLISECONDS_BEFORE_REPEAT = 400;
const MILLISECONDS_BETWEEN_REPEATS = 100;

const TEXT_KEY_TAKERS = 'input, textarea, select, [contenteditable]';
const PRESS_KEY_TAKERS = `${TEXT_KEY_TAKERS}, a, button:focus-visible`;
const PRESS_KEYS: ReadonlySet<string> = new Set(['Enter', ' ']);

const isMeantForPage = ({ altKey, ctrlKey, key, metaKey }: KeyboardEvent): boolean => {
  const takers = PRESS_KEYS.has(key) ? PRESS_KEY_TAKERS : TEXT_KEY_TAKERS;
  const isTaken = document.activeElement?.matches(takers) ?? false;
  return altKey || ctrlKey || metaKey || isTaken || document.querySelector(':modal') !== null;
};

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
    const key = isMeantForPage(event) ? undefined : findScreenKey(keyboard(), event);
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
