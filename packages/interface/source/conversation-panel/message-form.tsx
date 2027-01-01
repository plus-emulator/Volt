import type { Friend } from '@volt/world';
import { createSignal } from 'solid-js';
import { OpenHabbiconPicker } from '../habbicon-picker/open-habbicon-picker.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './message-form.module.css';

interface MessageFormProps {
  readonly controls: Pick<HotelControls, 'contributions' | 'friends' | 'habbicons' | 'newThings' | 'openPanel'>;
  readonly friend: Friend;
}

const LONGEST_MESSAGE = 255;

export const MessageForm = (props: MessageFormProps) => {
  const readText = useWindowTexts();
  const [text, setText] = createSignal('');
  const send = (): void => {
    const message = text().trim();
    if (message !== '') props.controls.friends.commands.sendMessage(props.friend.id, message);
    setText('');
  };
  return (
    <>
      <PlacedParts
        parts={props.controls.contributions.parts.conversation}
        place={{ friend: props.friend, text: text() }}
      />
      <div class={styles['form']}>
        <div class={styles['entry']}>
          <TextField
            type="text"
            label={readText('messenger.window.input.default', { FRIEND_NAME: props.friend.name })}
            text={text()}
            longestText={LONGEST_MESSAGE}
            onInput={setText}
            onEnter={send}
          />
          <LookButton look="etched" onPress={send}>
            {readText('widgets.chatinput.say')}
          </LookButton>
        </div>
        <OpenHabbiconPicker
          look="field"
          controls={props.controls}
          onChoose={(habbiconId) => props.controls.friends.commands.sendHabbicon(props.friend.id, habbiconId)}
        />
      </div>
    </>
  );
};
