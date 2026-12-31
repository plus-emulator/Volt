import { onCleanup } from 'solid-js';
import type { ChatField } from '../chat-field.ts';

export const visitChat = (chat: ChatField): (() => void) => {
  let isVisiting = false;
  chat.leave();
  const stopHandling = chat.handleKeys(({ key }) => {
    if (isVisiting && key === 'Enter') {
      isVisiting = false;
      queueMicrotask(() => chat.leave());
    }
    return false;
  });
  onCleanup(stopHandling);
  return () => {
    isVisiting = true;
    chat.focus();
  };
};
