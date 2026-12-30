import { RELATIONSHIPS } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import type { ProfileControls } from '../profile-controls.ts';
import { followRelationships } from '../relationship-list/follow-relationships.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ProfileRelationshipRow } from './profile-relationship-row.tsx';
import styles from './profile-relationships.module.css';

interface ProfileRelationshipsProps {
  readonly accountId: number;
  readonly friendCount: number;
  readonly controls: ProfileControls;
  readonly onMeetPlayers: () => void;
}

const SHOWN_RELATIONSHIPS = RELATIONSHIPS.filter((relationship) => relationship !== 'none');

export const ProfileRelationships = (props: ProfileRelationshipsProps) => {
  const readText = useWindowTexts();
  const summaries = followRelationships(props.controls, () => props.accountId);
  const [isAskingToLeave, setIsAskingToLeave] = createSignal(false);
  const meetPlayers = (): void => {
    props.onMeetPlayers();
    props.controls.profile.close();
  };
  return (
    <section class={styles['friends']}>
      <span class={styles['total']}>
        <StyledText name="extendedprofile.friends.count" values={{ count: props.friendCount }} />
      </span>
      <strong class={styles['heading']}>{readText('extendedprofile.relstatus')}</strong>
      <ul class={styles['relationships']}>
        <For each={SHOWN_RELATIONSHIPS}>
          {(relationship) => (
            <ProfileRelationshipRow
              relationship={relationship}
              summary={summaries().find((entry) => entry.relationship === relationship)}
              onOpenProfile={props.controls.open}
              onAddFriends={() => setIsAskingToLeave(true)}
            />
          )}
        </For>
      </ul>
      <Show when={isAskingToLeave()}>
        <ConfirmationCard
          question={readText('extendedprofile.add.friends.alert.title')}
          consequence={readText('extendedprofile.add.friends.alert.body')}
          confirmTitle={readText('generic.ok')}
          onConfirm={meetPlayers}
          onClose={() => setIsAskingToLeave(false)}
        />
      </Show>
    </section>
  );
};
