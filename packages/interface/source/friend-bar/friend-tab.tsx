import type { Friend, FriendNews } from '@volt/world';
import { lazy, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import styles from './friend-tab.module.css';
import { TabFrame } from './tab-frame.tsx';

const FriendTabMenu = lazy(() => import('./friend-tab-menu.tsx'), { export: 'FriendTabMenu' });

interface FriendTabProps {
  readonly controls: FriendsControls;
  readonly friend: Friend;
  readonly news: readonly FriendNews[] | undefined;
  readonly progress: ProgressControls;
  readonly unreadCount: number;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendTab = (props: FriendTabProps) => {
  const readText = useFirstRoomTexts();
  return (
    <TabFrame
      look="friend"
      header={(menuId) => (
        <div class={styles['header']}>
          <button
            class={styles['face']}
            type="button"
            title={readText('infostand.profile.link.tooltip')}
            aria-label={`${readText('infostand.profile.link.tooltip')}: ${props.friend.name}`}
            popovertarget={menuId}
            popovertargetaction="hide"
            onClick={() => props.onOpenProfile(props.friend.id)}
          >
            <PlayerFace figure={props.friend.figure} />
          </button>
          <button class={styles['name']} type="button" title={props.friend.name} popovertarget={menuId}>
            {props.friend.name}
          </button>
          <CountBadge count={props.unreadCount} label="unread messages" />
          <Show when={props.news}>
            <span class={styles['mark']}>
              <ArtIcon name="friend-news" title="!" />
            </span>
          </Show>
        </div>
      )}
      onClose={() => props.controls.friends.forgetNews(props.friend.id)}
    >
      {(menuId) => <FriendTabMenu {...props} menuId={menuId} />}
    </TabFrame>
  );
};
