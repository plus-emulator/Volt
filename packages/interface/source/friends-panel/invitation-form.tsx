import { createSignal } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './entry-form.module.css';

interface InvitationFormProps {
  readonly chosenCount: number;
  readonly onSend: (text: string) => void;
  readonly onStop: () => void;
}

const LONGEST_INVITATION = 120;

export const InvitationForm = (props: InvitationFormProps) => {
  const [text, setText] = createSignal('');
  const canSend = () => text().trim() !== '' && props.chosenCount > 0;
  const send = (): void => {
    if (canSend()) props.onSend(text().trim());
  };
  return (
    <>
      <span>Choose who to invite to your room: {props.chosenCount} chosen</span>
      <div class={styles['form']}>
        <TextField
          type="text"
          label="Your invitation"
          text={text()}
          longestText={LONGEST_INVITATION}
          onInput={setText}
          onEnter={send}
        />
        <PushButton isDisabled={!canSend()} onPress={send}>
          Send
        </PushButton>
        <PushButton onPress={props.onStop}>Cancel</PushButton>
      </div>
    </>
  );
};
