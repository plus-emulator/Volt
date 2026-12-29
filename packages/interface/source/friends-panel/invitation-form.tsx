import type { Friend } from '@volt/world';
import { createSignal } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './friend-list-footer.module.css';

interface InvitationFormProps {
  readonly friends: readonly Friend[];
  readonly onInvite: FriendsControls['invite'];
  readonly onStop: () => void;
}

const LONGEST_INVITATION = 120;

export const InvitationForm = (props: InvitationFormProps) => {
  const [text, setText] = createSignal('');
  const canSend = () => text().trim() !== '' && props.friends.length > 0;
  const send = (): void => {
    if (!canSend()) return;
    props.onInvite(
      props.friends.map(({ id }) => id),
      text().trim(),
    );
    props.onStop();
  };
  return (
    <>
      <span>
        Inviting {props.friends.length === 1 ? '1 friend' : `${props.friends.length} friends`} to come to you. Make sure
        you can be followed.
      </span>
      <TextField
        type="text"
        label="Your invitation"
        text={text()}
        longestText={LONGEST_INVITATION}
        onInput={setText}
        onEnter={send}
      />
      <div class={styles['buttons']}>
        <PushButton onPress={props.onStop}>Cancel</PushButton>
        <PushButton isMainAction isDisabled={!canSend()} onPress={send}>
          Send
        </PushButton>
      </div>
    </>
  );
};
