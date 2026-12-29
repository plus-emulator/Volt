import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { RoomView } from '../room-view.ts';
import { PlayerSummary } from './player-summary.tsx';
import styles from './player-row.module.css';
import { RelationshipMenu } from './relationship-menu.tsx';

interface FriendRowProps {
  readonly controls: FriendsControls;
  readonly friend: Friend;
  readonly unreadCount: number;
  readonly isChosen: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onChoose: () => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendRow = (props: FriendRowProps) => (
  <div class={[styles['row'], props.isChosen && styles['chosen']]}>
    <button
      class={styles['choice']}
      type="button"
      title={props.friend.motto}
      aria-pressed={props.isChosen ? 'true' : 'false'}
      onClick={() => props.onChoose()}
      onDblClick={() => props.controls.openConversation(props.friend.id)}
    >
      <PlayerSummary
        name={props.friend.name}
        figure={props.friend.figure}
        isOnline={props.friend.isOnline}
        loadPortrait={props.loadPortrait}
      />
      <CountBadge count={props.unreadCount} label="unread messages" />
    </button>
    <RelationshipMenu
      friend={props.friend}
      onChoose={(relationship) => props.controls.changeRelationship(props.friend.id, relationship)}
    />
    <Show when={props.friend.isOnline}>
      <ArtButton
        icon="friend-follow-friend"
        title="Follow"
        label={`Follow ${props.friend.name}`}
        onPress={() => props.controls.follow(props.friend.id)}
      />
    </Show>
    <ArtButton
      icon="friend-start-chat"
      title="Chat"
      label={`Send ${props.friend.name} a message`}
      onPress={() => props.controls.openConversation(props.friend.id)}
    />
    <ArtButton
      icon="small-profile"
      title="Profile"
      label={`Profile of ${props.friend.name}`}
      onPress={() => props.onOpenProfile(props.friend.id)}
    />
  </div>
);
