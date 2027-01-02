import { useFirstRoomTexts } from '../first-room-texts.ts';
import type { Landmark } from '../landmarks.ts';
import styles from './chat-bar.module.css';
import { type ChatControls, takeChatKey } from './take-chat-key.ts';

interface ChatInputProps {
  readonly controls: ChatControls;
  readonly isHidden: boolean;
}

const LONGEST_MESSAGE = 200;

export const ChatInput = (props: ChatInputProps) => {
  const readText = useFirstRoomTexts();
  return (
    <input
      ref={props.controls.field.attach}
      hidden={props.isHidden}
      class={styles['field']}
      data-landmark={'chat' satisfies Landmark}
      type="text"
      role={props.controls.field.suggestions() && 'combobox'}
      aria-expanded={props.controls.field.suggestions() && 'true'}
      aria-controls={props.controls.field.suggestions()?.listId}
      aria-activedescendant={props.controls.field.suggestions()?.activeId}
      enterkeyhint="send"
      autocomplete="off"
      maxlength={LONGEST_MESSAGE}
      placeholder={readText('widgets.chatinput.default')}
      aria-label="Chat message"
      value={props.controls.field.text()}
      onInput={(event) => props.controls.field.changeText(event.currentTarget.value)}
      onFocus={() => props.controls.field.changeFocus(true)}
      onBlur={() => props.controls.field.changeFocus(false)}
      onKeyDown={(event) => takeChatKey(event, props.controls)}
    />
  );
};
