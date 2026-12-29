import { createUniqueId, Show } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import { PlayerFace } from '../player-face/player-face.tsx';
import { FriendTabMenu, type FriendTabMenuProps } from './friend-tab-menu.tsx';
import styles from './friend-tab.module.css';

interface FriendTabProps extends Omit<FriendTabMenuProps, 'menuId'> {
  readonly unreadCount: number;
}

export const FriendTab = (props: FriendTabProps) => {
  const menuId = createUniqueId();
  return (
    <>
      <button
        class={styles['tab']}
        style={{ 'anchor-name': `--${menuId}` }}
        type="button"
        title={props.friend.name}
        popovertarget={menuId}
      >
        <span class={styles['face']}>
          <PlayerFace figure={props.friend.figure} />
        </span>
        <span class={styles['name']}>{props.friend.name}</span>
        <CountBadge count={props.unreadCount} label="unread messages" />
        <Show when={props.news}>
          <span class={styles['mark']} title="Has news">
            !<HiddenText> has news</HiddenText>
          </span>
        </Show>
      </button>
      <FriendTabMenu {...props} menuId={menuId} />
    </>
  );
};
