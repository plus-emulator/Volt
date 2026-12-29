import { createEffect, onSettled } from 'solid-js';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import styles from './chat-bar.module.css';
import { type ChatControls, takeChatKey } from './take-chat-key.ts';

const LONGEST_MESSAGE = 200;
const NO_PLACE = {};

const isTypingElsewhere = (): boolean => document.activeElement?.matches('input, textarea, [contenteditable]') ?? false;

export const ChatBar = (props: ChatControls) => {
  const { avatar, contributions, field } = props;

  const focusField = ({ ctrlKey, key, metaKey }: KeyboardEvent): void => {
    if (key.length === 1 && !ctrlKey && !metaKey && !isTypingElsewhere()) field.focus();
  };

  createEffect(
    () => field.text() !== '',
    (isTyping, wasTyping) => {
      if (isTyping !== (wasTyping ?? false)) avatar.showTyping(isTyping);
    },
  );

  onSettled(() => {
    document.addEventListener('keydown', focusField);
    return () => {
      document.removeEventListener('keydown', focusField);
      field.attach(undefined);
    };
  });

  return (
    <div class={styles['bar']}>
      <div class={styles['parts']}>
        <PlacedParts parts={contributions.parts.chatBar} place={NO_PLACE} />
      </div>
      <input
        ref={field.attach}
        class={styles['field']}
        type="text"
        role={field.suggestions() && 'combobox'}
        aria-expanded={field.suggestions() && 'true'}
        aria-controls={field.suggestions()?.listId}
        aria-activedescendant={field.suggestions()?.activeId}
        enterkeyhint="send"
        autocomplete="off"
        maxlength={LONGEST_MESSAGE}
        placeholder="Click here to chat…"
        aria-label="Chat message"
        value={field.text()}
        onInput={(event) => field.changeText(event.currentTarget.value)}
        onFocus={() => field.changeFocus(true)}
        onBlur={() => field.changeFocus(false)}
        onKeyDown={(event) => takeChatKey(event, props)}
      />
    </div>
  );
};
