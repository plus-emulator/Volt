import type { Friend } from '@volt/world';
import { createUniqueId } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './friend-tab.module.css';

interface FriendTabProps {
  readonly controls: Pick<FriendsControls, 'follow' | 'openConversation'>;
  readonly friend: Friend;
  readonly unreadCount: number;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendTab = (props: FriendTabProps) => {
  const menuId = createUniqueId();
  return (
    <>
      <button class={styles['tab']} type="button" title={props.friend.name} popovertarget={menuId}>
        <span class={styles['face']}>
          <PlayerFace figure={props.friend.figure} loadPortrait={props.loadPortrait} />
        </span>
        <span class={styles['name']}>{props.friend.name}</span>
        <CountBadge count={props.unreadCount} label="unread messages" />
      </button>
      <div id={menuId} class={styles['menu']} popover="auto">
        <ArtButton
          icon="message"
          title="Chat"
          label={`Send ${props.friend.name} a message`}
          closedMenuId={menuId}
          onPress={() => props.controls.openConversation(props.friend.id)}
        />
        <ArtButton
          icon="follow"
          title="Follow"
          label={`Go to the room ${props.friend.name} is in`}
          closedMenuId={menuId}
          onPress={() => props.controls.follow(props.friend.id)}
        />
        <ArtButton
          icon="friend-profile"
          title="Profile"
          label={`Profile of ${props.friend.name}`}
          closedMenuId={menuId}
          onPress={() => props.onOpenProfile(props.friend.id)}
        />
      </div>
    </>
  );
};
