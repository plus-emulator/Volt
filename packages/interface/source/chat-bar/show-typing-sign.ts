import { createEffect, onCleanup } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import type { ChatField } from '../chat-field.ts';

const IDLE_MILLISECONDS = 10_000;

export const showTypingSign = (field: ChatField, showTyping: AvatarControls['showTyping']): void => {
  let isShown = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const show = (isTyping: boolean): void => {
    if (isTyping !== isShown) showTyping(isTyping);
    isShown = isTyping;
  };
  createEffect(field.text, (text) => {
    clearTimeout(timer);
    show(text !== '');
    if (text !== '') timer = setTimeout(() => show(false), IDLE_MILLISECONDS);
  });
  onCleanup(() => clearTimeout(timer));
};
