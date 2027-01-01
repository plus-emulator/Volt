import type { Friend, FriendNews } from '@volt/world';
import { lazy } from 'solid-js';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PlayerFace } from '../player-face/player-face.tsx';
import styles from './friend-tab.module.css';
import { TabFrame } from './tab-frame.tsx';

const NewsMark = lazy(() => import('./news-mark.tsx'), { export: 'NewsMark' });
const FriendTabMenu = lazy(() => import('./friend-tab-menu.tsx'), { export: 'FriendTabMenu' });

interface FriendTabProps {
  readonly controls: Pick<HotelControls, 'badges' | 'friends' | 'profile' | 'progress'>;
  readonly friend: Friend;
  readonly news: readonly FriendNews[] | undefined;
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
            onClick={() => props.controls.profile.commands.open(props.friend.id)}
          >
            <PlayerFace figure={props.friend.figure} />
          </button>
          <button class={styles['name']} type="button" title={props.friend.name} popovertarget={menuId}>
            {props.friend.name}
          </button>
          <LoadedPanel when={props.news !== undefined}>
            <NewsMark />
          </LoadedPanel>
        </div>
      )}
      onClose={() => props.controls.friends.commands.forgetNews(props.friend.id)}
    >
      {(menuId) => <FriendTabMenu {...props} menuId={menuId} />}
    </TabFrame>
  );
};
