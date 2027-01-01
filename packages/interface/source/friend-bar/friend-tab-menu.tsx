import type { Friend, FriendNews } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendNewsList } from './friend-news-list.tsx';
import styles from './friend-tab-menu.module.css';
import '../window-foundation.css';

interface FriendTabMenuProps {
  readonly menuId: string;
  readonly controls: Pick<HotelControls, 'badges' | 'friends' | 'profile' | 'progress'>;
  readonly friend: Friend;
  readonly news: readonly FriendNews[] | undefined;
}

export const FriendTabMenu = (props: FriendTabMenuProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Show when={props.news}>{(news) => <FriendNewsList news={news()} controls={props.controls} />}</Show>
      <div class={styles['commands']}>
        <ArtButton
          icon="message"
          title="Chat"
          label={readText('friend.bar.message')}
          closedMenuId={props.menuId}
          onPress={() => props.controls.friends.conversationWindow.open(props.friend.id)}
        />
        <Show when={props.friend.canFollow}>
          <ArtButton
            icon="follow"
            title="Follow"
            label={readText('friend.bar.visit')}
            closedMenuId={props.menuId}
            onPress={() => props.controls.friends.commands.follow(props.friend.id)}
          />
        </Show>
        <ArtButton
          icon="friend-profile"
          title="Profile"
          label={readText('friendbar.request.profile')}
          closedMenuId={props.menuId}
          onPress={() => props.controls.profile.commands.open(props.friend.id)}
        />
      </div>
    </>
  );
};
