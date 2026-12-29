import { createSignal } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { StaffCommands } from '../staff-controls.ts';
import { StaffTextField } from './staff-text-field.tsx';
import styles from './staff-panel.module.css';

interface RoomTextFormProps {
  readonly readyTexts: readonly string[];
  readonly onSend: StaffCommands['addressRoom'];
}

export const RoomTextForm = (props: RoomTextFormProps) => {
  const [text, setText] = createSignal('');
  const isEmpty = () => text().trim() === '';
  const send = (tone: 'caution' | 'message'): void => {
    props.onSend(tone, text().trim());
    setText('');
  };
  return (
    <div class={styles['form']}>
      <StaffTextField
        title="Text for everybody in this room"
        text={text()}
        readyTexts={props.readyTexts}
        onChange={setText}
      />
      <ButtonRow>
        <PushButton isDisabled={isEmpty()} onPress={() => send('caution')}>
          Send as caution
        </PushButton>
        <PushButton isDisabled={isEmpty()} onPress={() => send('message')}>
          Send as message
        </PushButton>
      </ButtonRow>
    </div>
  );
};
