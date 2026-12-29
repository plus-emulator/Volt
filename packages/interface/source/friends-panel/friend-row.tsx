import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './player-row.module.css';
import { ProfileButton } from './profile-button.tsx';
import { RelationshipMenu } from './relationship-menu.tsx';

interface FriendRowProps {
  readonly controls: FriendsControls;
  readonly friend: Friend;
  readonly unreadCount: number;
  readonly isChosen: boolean;
  readonly isStriped: boolean;
  readonly onChoose: () => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendRow = (props: FriendRowProps) => (
  <div
    class={[styles['row'], props.isChosen && styles['chosen']]}
    title={props.friend.motto}
    data-striped={props.isStriped ? '' : undefined}
  >
    <span class={styles['face']} data-offline={props.friend.isOnline ? undefined : ''}>
      <Show when={props.friend.figure}>
        {(figure) => <SpeakerFace speaker={{ figure: figure(), kind: 'player' }} />}
      </Show>
    </span>
    <ProfileButton accountId={props.friend.id} playerName={props.friend.name} onOpenProfile={props.onOpenProfile} />
    <button
      class={styles['choice']}
      type="button"
      aria-pressed={props.isChosen ? 'true' : 'false'}
      onClick={() => props.onChoose()}
      onDblClick={() => props.controls.openConversation(props.friend.id)}
    >
      <span class={styles['name']}>{props.friend.name}</span>
      <CountBadge count={props.unreadCount} label="unread messages" />
    </button>
    <RelationshipMenu
      friend={props.friend}
      onChoose={(relationship) => props.controls.changeRelationship(props.friend.id, relationship)}
    />
    <Show when={props.friend.isOnline} fallback={<span class={styles['absent']} />}>
      <ArtButton
        icon="friend-follow-friend"
        title="→"
        label={`Follow ${props.friend.name}`}
        onPress={() => props.controls.follow(props.friend.id)}
      />
      <ArtButton
        icon="friend-start-chat"
        title="✉"
        label={`Send ${props.friend.name} a message`}
        onPress={() => props.controls.openConversation(props.friend.id)}
      />
    </Show>
  </div>
);
