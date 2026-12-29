import { createEffect, createSignal, onSettled } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import styles from './chat-bar.module.css';
import { readChatLine } from './read-chat-line.ts';

const LONGEST_MESSAGE = 200;

export interface ChatDraft {
  readonly text: string;
}

interface ChatBarProps {
  readonly avatar: AvatarControls;
  readonly draft: ChatDraft | undefined;
}

const isTypingElsewhere = (): boolean => document.activeElement?.matches('input, textarea, [contenteditable]') ?? false;

const reportChanges = (show: (isTyping: boolean) => void): ((isTyping: boolean) => void) => {
  let isShown = false;
  return (isTyping) => {
    if (isTyping !== isShown) show(isTyping);
    isShown = isTyping;
  };
};

export const ChatBar = (props: ChatBarProps) => {
  const [input, setInput] = createSignal<HTMLInputElement>();
  const showTyping = reportChanges((isTyping) => props.avatar.showTyping(isTyping));

  const send = (field: HTMLInputElement, isShouted: boolean): void => {
    const { text, volume } = readChatLine(field.value.trim(), isShouted);
    if (text !== '') props.avatar.speak(text, volume);
    field.value = '';
    showTyping(false);
  };

  const focusInput = ({ ctrlKey, key, metaKey }: KeyboardEvent): void => {
    if (key.length === 1 && !ctrlKey && !metaKey && !isTypingElsewhere()) input()?.focus();
  };

  createEffect(
    () => ({ draft: props.draft, field: input() }),
    ({ draft, field }) => {
      if (!draft || !field) return;
      field.value = draft.text;
      field.focus();
    },
  );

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
