import { type Element as SolidElement, onSettled } from 'solid-js';
import { isTyping } from '../is-typing.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import styles from './chat-bar.module.css';
import { showTypingSign } from './show-typing-sign.ts';
import { type ChatControls, takeChatKey } from './take-chat-key.ts';

interface ChatBarProps extends ChatControls {
  readonly bubblePicker: SolidElement;
  readonly children: SolidElement;
}

const LONGEST_MESSAGE = 200;
const NO_PLACE = {};

const isPressing = (key: string): boolean => key === ' ' && document.activeElement !== document.body;

export const ChatBar = (props: ChatBarProps) => {
  const { avatar, contributions, field } = props;

  const focusField = ({ ctrlKey, key, metaKey }: KeyboardEvent): void => {
    if (key.length === 1 && !ctrlKey && !metaKey && !isTyping() && !isPressing(key)) field.focus();
  };

  showTypingSign(field, avatar.showTyping);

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
      <div class={styles['frame']}>
        {props.bubblePicker}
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
      {props.children}
    </div>
  );
};
