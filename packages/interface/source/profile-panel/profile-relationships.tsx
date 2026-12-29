import { RELATIONSHIPS } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import type { ProfileControls } from '../profile-controls.ts';
import { followRelationships } from '../relationship-list/follow-relationships.ts';
import type { RoomView } from '../room-view.ts';
import { ProfileRelationshipRow } from './profile-relationship-row.tsx';
import styles from './profile-relationships.module.css';

interface ProfileRelationshipsProps {
  readonly accountId: number;
  readonly friendCount: number;
  readonly isOwnProfile: boolean;
  readonly controls: ProfileControls;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onMeetPlayers: () => void;
}

const SHOWN_RELATIONSHIPS = RELATIONSHIPS.filter((relationship) => relationship !== 'none');

export const ProfileRelationships = (props: ProfileRelationshipsProps) => {
  const summaries = followRelationships(props.controls, () => props.accountId);
  const [isAskingToLeave, setIsAskingToLeave] = createSignal(false);
  const meetPlayers = (): void => {
    props.onMeetPlayers();
    props.controls.profile.close();
  };
  return (
    <>
      <span>
        <b>Friends:</b> {props.friendCount}
      </span>
      <b>Relationship Status:</b>
      <ul class={styles['relationships']}>
        <For each={SHOWN_RELATIONSHIPS}>
          {(relationship) => (
            <ProfileRelationshipRow
              relationship={relationship}
              summary={summaries().find((entry) => entry.relationship === relationship)}
              canAddFriends={props.isOwnProfile}
              loadPortrait={props.loadPortrait}
              onOpenProfile={props.controls.open}
              onAddFriends={() => setIsAskingToLeave(true)}
            />
          )}
        </For>
      </ul>
      <Show when={isAskingToLeave()}>
        <ConfirmationCard
          question="Leave room?"
          consequence="This link will take you to a friend finding room and will cause you to leave the room you are currently in!"
          confirmTitle="Add friends"
          onConfirm={meetPlayers}
          onClose={() => setIsAskingToLeave(false)}
        />
      </Show>
    </>
  );
};
