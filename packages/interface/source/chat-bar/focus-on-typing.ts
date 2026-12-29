import { onSettled } from 'solid-js';
import type { ChatField } from '../chat-field.ts';
import { isTyping } from '../is-typing.ts';

const isPressing = (key: string): boolean => key === ' ' && document.activeElement !== document.body;

export const focusOnTyping = (field: ChatField): void => {
  const focusField = ({ ctrlKey, key, metaKey }: KeyboardEvent): void => {
    if (key.length === 1 && !ctrlKey && !metaKey && !isTyping() && !isPressing(key)) field.focus();
  };

  onSettled(() => {
    document.addEventListener('keydown', focusField);
    return () => {
      document.removeEventListener('keydown', focusField);
      field.attach(undefined);
    };
  });
};
