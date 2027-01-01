import type { Friend, FriendNews } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendNewsList } from './friend-news-list.tsx';
import styles from './friend-tab-menu.module.css';
import '../window-foundation.css';

interface FriendTabMenuProps {
  readonly menuId: string;
  readonly controls: Pick<FriendsControls, 'commands' | 'conversationWindow'>;
  readonly friend: Friend;
  readonly news: readonly FriendNews[] | undefined;
  readonly progress: ProgressControls;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendTabMenu = (props: FriendTabMenuProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Show when={props.news}>{(news) => <FriendNewsList news={news()} progress={props.progress} />}</Show>
      <div class={styles['commands']}>
        <ArtButton
          icon="message"
          title="Chat"
          label={readText('friend.bar.message')}
          closedMenuId={props.menuId}
          onPress={() => props.controls.conversationWindow.open(props.friend.id)}
        />
        <Show when={props.friend.canFollow}>
          <ArtButton
            icon="follow"
            title="Follow"
            label={readText('friend.bar.visit')}
            closedMenuId={props.menuId}
            onPress={() => props.controls.commands.follow(props.friend.id)}
          />
        </Show>
        <ArtButton
          icon="friend-profile"
          title="Profile"
          label={readText('friendbar.request.profile')}
          closedMenuId={props.menuId}
          onPress={() => props.onOpenProfile(props.friend.id)}
        />
      </div>
    </>
  );
};
