import { Portal } from '@solidjs/web';
import type { Friend } from '@volt/world';
import { createSignal } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';

interface InvitationCardProps {
  readonly friends: readonly Friend[];
  readonly onInvite: FriendsControls['invite'];
  readonly onClose: () => void;
}

const LONGEST_INVITATION = 120;

export const InvitationCard = (props: InvitationCardProps) => {
  const [text, setText] = createSignal('');
  const invite = (): void =>
    props.onInvite(
      props.friends.map(({ id }) => id),
      text().trim(),
    );
  return (
    <Portal>
      <ModalCard
        title="Invitation"
        frame="blue"
        text={`Inviting ${props.friends.length} people to this room.`}
        field={() => (
          <>
            <LongTextField label="Invitation" text={text()} longestText={LONGEST_INVITATION} onInput={setText} />
            <span>Make sure you can be followed.</span>
          </>
        )}
        onClose={props.onClose}
      >
        {(close) => (
          <>
            <LinkButton onPress={close}>Cancel</LinkButton>
            <PushButton
              isDisabled={text().trim() === '' || props.friends.length === 0}
              onPress={() => {
                invite();
                close();
              }}
            >
              Send
            </PushButton>
          </>
        )}
      </ModalCard>
    </Portal>
  );
};
