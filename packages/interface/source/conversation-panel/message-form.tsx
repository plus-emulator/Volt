import type { Friend } from '@volt/world';
import { createSignal } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { OpenHabbiconPicker } from '../habbicon-picker/open-habbicon-picker.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './message-form.module.css';

interface MessageFormProps {
  readonly controls: FriendsControls;
  readonly contributions: Contributions;
  readonly habbicons: HabbiconControls;
  readonly friend: Friend;
}

const LONGEST_MESSAGE = 255;

export const MessageForm = (props: MessageFormProps) => {
  const readText = useWindowTexts();
  const [text, setText] = createSignal('');
  const send = (): void => {
    const message = text().trim();
    if (message !== '') props.controls.commands.sendMessage(props.friend.id, message);
    setText('');
  };
  return (
    <>
      <PlacedParts parts={props.contributions.parts.conversation} place={{ friend: props.friend, text: text() }} />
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
          controls={props.habbicons}
          onChoose={(habbiconId) => props.controls.commands.sendHabbicon(props.friend.id, habbiconId)}
        />
      </div>
    </>
  );
};
