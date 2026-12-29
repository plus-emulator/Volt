import type { Friend } from '@volt/world';
import { For } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followUnreadCounts } from '../follow-unread-counts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { RoomView } from '../room-view.ts';
import { ScrollRow } from '../scroll-row/scroll-row.tsx';
import styles from './conversation-faces.module.css';

interface ConversationFacesProps {
  readonly controls: FriendsControls;
  readonly friend: Friend;
  readonly friendIds: readonly number[];
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const ConversationFaces = (props: ConversationFacesProps) => {
  const countUnread = followUnreadCounts(props.controls.conversations);
  const friends = () => props.friendIds.flatMap((friendId) => props.friendsById.get(friendId) ?? []);
  return (
    <ScrollRow>
      <For each={friends()} keyed={({ id }) => id}>
        {(friend) => (
          <button
            class={styles['choice']}
            type="button"
            title={friend().name}
            aria-label={`Chat with ${friend().name}`}
            aria-pressed={friend().id === props.friend.id ? 'true' : 'false'}
            onClick={() => props.controls.openConversation(friend().id)}
          >
            <span class={[styles['face'], !friend().isOnline && styles['offline']]}>
              <PlayerFace figure={friend().figure} loadPortrait={props.loadPortrait} />
            </span>
            <CountBadge count={countUnread(friend().id)} label="unread messages" />
          </button>
        )}
      </For>
    </ScrollRow>
  );
};
