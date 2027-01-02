import type { KeyboardLayout, ScreenKeyboard } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import type { ChatField } from '../chat-field.ts';
import { isTyping } from '../is-typing.ts';
import { CHAT_KEY, findScreenKey, SCREEN_KEYS } from './key-names.ts';
import { visitChat } from './visit-chat.ts';

const MILLISECONDS_BEFORE_REPEAT = 500;
const MILLISECONDS_BETWEEN_REPEATS = 100;

const CHAT_LETTER = String.fromCharCode(CHAT_KEY);
const PRESS_KEY_TAKERS = 'a, button:focus-visible';
const PRESS_KEYS: ReadonlySet<string> = new Set(['Enter', ' ']);

const isMeantForPage = ({ altKey, ctrlKey, key, metaKey }: KeyboardEvent): boolean => {
  const hasShortcut = altKey || ctrlKey || metaKey;
  const isPress = PRESS_KEYS.has(key) && document.activeElement?.matches(PRESS_KEY_TAKERS);
  return hasShortcut || isPress || isTyping() || document.querySelector(':modal') !== null;
};

const swallow = (event: Event): void => {
  event.preventDefault();
  event.stopImmediatePropagation();
};

interface HeldKeyboard {
  readonly chat: ChatField;
  readonly keyboard: () => ScreenKeyboard;
  readonly layout: () => KeyboardLayout;
  readonly onAnswer: (input: string) => void;
}

const createHeldKeys = (keyboard: () => ScreenKeyboard, onAnswer: (input: string) => void) => {
  const [heldKeys, setHeldKeys] = createSignal<readonly number[]>([]);
  let held: readonly number[] = [];
  let timer = 0;

  const send = (key: number): void => {
    const { input } = SCREEN_KEYS.get(key) ?? {};
    if (input) onAnswer(input);
  };
  const repeatLast = (delay: number): void => {
    clearTimeout(timer);
    const last = held.at(-1);
    if (last === undefined || !keyboard().isRepeating) return;
    timer = window.setTimeout(() => {
      send(last);
      repeatLast(MILLISECONDS_BETWEEN_REPEATS);
    }, delay);
  };
  const hold = (keys: readonly number[], delay: number): void => {
    held = keys;
    setHeldKeys(keys);
    repeatLast(delay);
  };
  const press = (key: number): void => {
    if (held.includes(key)) return;
    hold([...held, key], MILLISECONDS_BEFORE_REPEAT);
    send(key);
  };
  const release = (key: number): void => {
    if (!held.includes(key)) return;
    const others = held.filter((other) => other !== key);
    hold(others, MILLISECONDS_BETWEEN_REPEATS);
  };
  onCleanup(() => clearTimeout(timer));
  return { heldKeys, press, release, releaseAll: (): void => hold([], 0) };
};

export const holdKeys = ({ chat, keyboard, layout, onAnswer }: HeldKeyboard) => {
  const { heldKeys, press, release, releaseAll } = createHeldKeys(keyboard, onAnswer);
  const openChat = visitChat(chat);
  const keysByPlace = new Map<string, number>();
  const controller = new AbortController();
  const { signal } = controller;

  const takeKey = (event: KeyboardEvent): void => {
    if (isMeantForPage(event)) return;
    const key = findScreenKey(keyboard(), layout(), event);
    if (key !== undefined || event.key.length === 1) swallow(event);
    if (key === undefined || event.repeat) return;
    keysByPlace.set(event.code, key);
    press(key);
  };
  const leaveKey = (event: KeyboardEvent): void => {
    const key = keysByPlace.get(event.code);
    keysByPlace.delete(event.code);
    if (key !== undefined) release(key);
    else if (event.key.toUpperCase() === CHAT_LETTER && !isMeantForPage(event)) openChat();
  };

  window.addEventListener('keydown', takeKey, { capture: true, signal });
  window.addEventListener('keyup', leaveKey, { signal });
  window.addEventListener('blur', releaseAll, { signal });
  onCleanup(() => controller.abort());
  return { heldKeys, press, release };
};
