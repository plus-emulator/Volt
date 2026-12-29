import type { Friend } from '@volt/world';
import { CountBadge } from '../count-badge/count-badge.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './friend-row.module.css';
import { PlayerSummary } from './player-summary.tsx';
import { RELATIONSHIP_SIGNS } from '../relationship-signs.ts';

interface FriendRowProps {
  readonly friend: Friend;
  readonly unreadCount: number;
  readonly isChosen: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onChoose: () => void;
}

export const FriendRow = (props: FriendRowProps) => (
  <button
    class={styles['row']}
    type="button"
    aria-pressed={props.isChosen ? 'true' : undefined}
    onClick={() => props.onChoose()}
  >
    <PlayerSummary
      name={props.friend.name}
      figure={props.friend.figure}
      note={props.friend.isOnline ? props.friend.motto : 'Offline'}
      isOnline={props.friend.isOnline}
      loadPortrait={props.loadPortrait}
    />
    {RELATIONSHIP_SIGNS[props.friend.relationship]}
    <CountBadge count={props.unreadCount} label="unread messages" />
  </button>
);
