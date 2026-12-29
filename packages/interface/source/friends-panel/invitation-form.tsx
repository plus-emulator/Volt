import { createSignal, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './entry-form.module.css';

interface InvitationFormProps {
  readonly invitedIds: ReadonlySet<number> | undefined;
  readonly onStart: () => void;
  readonly onStop: () => void;
  readonly onSend: (text: string) => void;
}

const LONGEST_INVITATION = 120;

export const InvitationForm = (props: InvitationFormProps) => {
  const [text, setText] = createSignal('');
  const canSend = () => text().trim() !== '' && props.invitedIds !== undefined && props.invitedIds.size > 0;
  const send = (): void => {
    if (!canSend()) return;
    props.onSend(text().trim());
    setText('');
    props.onStop();
  };
  return (
    <Show when={props.invitedIds} fallback={<PushButton onPress={props.onStart}>Invite friends</PushButton>}>
      {(invitedIds) => (
        <>
          <span>Choose who to invite to your room: {invitedIds().size} chosen</span>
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
      )}
    </Show>
  );
};
