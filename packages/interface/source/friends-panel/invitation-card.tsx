import { Portal } from '@solidjs/web';
import type { Friend } from '@volt/world';
import { createSignal } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface InvitationCardProps {
  readonly friends: readonly Friend[];
  readonly onInvite: FriendsControls['invite'];
  readonly onClose: () => void;
}

const LONGEST_INVITATION = 120;

export const InvitationCard = (props: InvitationCardProps) => {
  const readText = useWindowTexts();
  const [text, setText] = createSignal('');
  const invite = (): void =>
    props.onInvite(
      props.friends.map(({ id }) => id),
      text().trim(),
    );
  return (
    <Portal>
      <ModalCard
        title={readText('friendlist.invite.title')}
        frame="blue"
        text={readText('friendlist.invite.summary', { count: props.friends.length })}
        field={() => (
          <>
            <LongTextField
              label={readText('friendlist.invite.title')}
              text={text()}
              longestText={LONGEST_INVITATION}
              onInput={setText}
            />
            <span>{readText('friendlist.invite.note')}</span>
          </>
        )}
        onClose={props.onClose}
      >
        {(close) => (
          <>
            <LinkButton onPress={close}>{readText('generic.cancel')}</LinkButton>
            <PushButton
              isDisabled={text().trim() === '' || props.friends.length === 0}
              onPress={() => {
                invite();
                close();
              }}
            >
              {readText('friendlist.invite.send')}
            </PushButton>
          </>
        )}
      </ModalCard>
    </Portal>
  );
};
