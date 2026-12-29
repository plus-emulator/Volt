import { createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { sortFriends } from '../friends-panel/arrange-friends.ts';
import { PlayerSummary } from '../friends-panel/player-summary.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';

const ROW_HEIGHT = 48;

export const FriendInviter = (props: GroupPanelProps) => {
  const friendsById = followSource(props.friends, (source) => source.friendsById);
  const friends = createMemo(() => sortFriends(friendsById()));
  return (
    <div class={styles['friends']}>
      <Show when={friends().length > 0} fallback="You can invite friends. You have none yet.">
        <VirtualGrid entries={friends()} cellHeight={ROW_HEIGHT}>
          {(friend) => (
            <div class={styles['row']}>
              <PlayerSummary
                name={friend().name}
                figure={friend().figure}
                note={friend().isOnline ? friend().motto : 'Offline'}
                isOnline={friend().isOnline}
              />
              <PushButton
                label={`Invite ${friend().name}`}
                onPress={() => props.controls.members.inviteFriend(props.details.id, friend().id)}
              >
                Invite
              </PushButton>
            </div>
          )}
        </VirtualGrid>
      </Show>
    </div>
  );
};
