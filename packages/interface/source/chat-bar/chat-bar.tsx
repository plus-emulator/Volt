import type { Speech } from '@volt/world';
import { createSignal, onSettled } from 'solid-js';
import styles from './chat-bar.module.css';
import { readChatLine } from './read-chat-line.ts';

const LONGEST_MESSAGE = 200;

export interface ChatCommands {
  readonly speak: (text: string, volume: Speech['volume']) => void;
  readonly showTyping: (isTyping: boolean) => void;
}

interface ChatBarProps {
  readonly commands: ChatCommands;
}

const isTypingElsewhere = (): boolean => document.activeElement?.matches('input, textarea, [contenteditable]') ?? false;

export const ChatBar = (props: ChatBarProps) => {
  const [input, setInput] = createSignal<HTMLInputElement>();
  let isTyping = false;

  const showTyping = (hasText: boolean): void => {
    if (hasText === isTyping) return;
    isTyping = hasText;
    props.commands.showTyping(hasText);
  };

  const send = (field: HTMLInputElement, isShouted: boolean): void => {
    const { text, volume } = readChatLine(field.value.trim(), isShouted);
    if (text !== '') props.commands.speak(text, volume);
    field.value = '';
    showTyping(false);
  };

  const focusInput = ({ ctrlKey, key, metaKey }: KeyboardEvent): void => {
    if (key.length === 1 && !ctrlKey && !metaKey && !isTypingElsewhere()) input()?.focus();
  };

  onSettled(() => {
    document.addEventListener('keydown', focusInput);
    return () => document.removeEventListener('keydown', focusInput);
  });

  return (
    <input
      ref={setInput}
      class={styles['bar']}
      type="text"
      enterkeyhint="send"
      autocomplete="off"
      maxlength={LONGEST_MESSAGE}
      placeholder="Click here to chat…"
      aria-label="Chat message"
      onInput={(event) => showTyping(event.currentTarget.value !== '')}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !event.isComposing) send(event.currentTarget, event.shiftKey);
      }}
    />
  );
};
