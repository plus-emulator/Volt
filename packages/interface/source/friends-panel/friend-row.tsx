import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { FriendContact } from './friend-contact.tsx';
import { PlayerSummary } from './player-summary.tsx';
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
    class={[styles['row'], styles['friend'], props.isChosen && styles['chosen']]}
    data-striped={props.isStriped ? '' : undefined}
  >
    <Show when={!isPhone()}>
      <span class={styles['face']}>
        <Show when={props.friend.isOnline && props.friend.figure}>
          {(figure) => <SpeakerFace speaker={{ figure: figure(), kind: 'player' }} />}
        </Show>
      </span>
      <ProfileButton accountId={props.friend.id} playerName={props.friend.name} onOpenProfile={props.onOpenProfile} />
    </Show>
    <button
      class={styles['choice']}
      type="button"
      aria-pressed={props.isChosen ? 'true' : 'false'}
      onClick={() => props.onChoose()}
      onDblClick={() => props.controls.conversationWindow.open(props.friend.id)}
    >
      <Show when={isPhone()} fallback={<span class={styles['name']}>{props.friend.name}</span>}>
        <PlayerSummary
          name={props.friend.name}
          figure={props.friend.figure}
          note={props.friend.motto}
          isOnline={props.friend.isOnline}
        />
      </Show>
      <Show when={isPhone()}>
        <CountBadge count={props.unreadCount} label="unread messages" />
      </Show>
    </button>
    <Show when={!isPhone()}>
      <RelationshipMenu
        friend={props.friend}
        onChoose={(relationship) => props.controls.commands.changeRelationship(props.friend.id, relationship)}
      />
    </Show>
    <Show when={props.friend.isOnline || props.friend.canReceiveOffline} fallback={<span class={styles['absent']} />}>
      <FriendContact friend={props.friend} controls={props.controls} />
    </Show>
  </div>
);
