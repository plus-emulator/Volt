import type { Room } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import styles from './chat-bar.module.css';
import { focusOnTyping } from './focus-on-typing.ts';
import { showTypingSign } from './show-typing-sign.ts';
import { type ChatControls, takeChatKey } from './take-chat-key.ts';

interface ChatBarProps extends ChatControls {
  readonly room: Room;
  readonly bubblePicker: SolidElement;
  readonly children: SolidElement;
}

const LONGEST_MESSAGE = 200;
const NO_PLACE = {};

export const ChatBar = (props: ChatBarProps) => {
  const readText = useFirstRoomTexts();
  const secondsPaused = createCountdown(followSource(props.room, (room) => room.policies.chatResumesAt));
  showTypingSign(props.field, props.avatar.showTyping);
  focusOnTyping(props.field);

  return (
    <div class={styles['bar']}>
      <div class={styles['parts']}>
        <PlacedParts parts={props.contributions.parts.chatBar} place={NO_PLACE} />
      </div>
      <div class={styles['frame']}>
        {props.bubblePicker}
        <Show when={secondsPaused() > 0}>
          <output class={styles['pause']}>
            {readText('chat.input.alert.flood').replace('%time%', String(secondsPaused()))}
          </output>
        </Show>
        <input
          ref={props.field.attach}
          hidden={secondsPaused() > 0}
          class={styles['field']}
          type="text"
          role={props.field.suggestions() && 'combobox'}
          aria-expanded={props.field.suggestions() && 'true'}
          aria-controls={props.field.suggestions()?.listId}
          aria-activedescendant={props.field.suggestions()?.activeId}
          enterkeyhint="send"
          autocomplete="off"
          maxlength={LONGEST_MESSAGE}
          placeholder={readText('widgets.chatinput.default')}
          aria-label="Chat message"
          value={props.field.text()}
          onInput={(event) => props.field.changeText(event.currentTarget.value)}
          onFocus={() => props.field.changeFocus(true)}
          onBlur={() => props.field.changeFocus(false)}
          onKeyDown={(event) => takeChatKey(event, props)}
        />
      </div>
      {props.children}
    </div>
  );
};
