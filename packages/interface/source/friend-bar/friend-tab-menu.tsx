import type { Friend, FriendNews } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { FriendNewsList } from './friend-news-list.tsx';
import styles from './friend-tab.module.css';

export interface FriendTabMenuProps {
  readonly menuId: string;
  readonly controls: Pick<FriendsControls, 'follow' | 'friends' | 'openConversation'>;
  readonly friend: Friend;
  readonly news: readonly FriendNews[] | undefined;
  readonly progress: ProgressControls;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendTabMenu = (props: FriendTabMenuProps) => {
  const [isOpen, setIsOpen] = createSignal(false);
  const changeOpen = ({ newState }: ToggleEvent): void => {
    setIsOpen(newState === 'open');
    if (newState === 'closed') props.controls.friends.forgetNews(props.friend.id);
  };
  return (
    <div
      id={props.menuId}
      class={styles['menu']}
      style={{ 'position-anchor': `--${props.menuId}` }}
      popover="auto"
      onToggle={changeOpen}
    >
      <Show when={isOpen() && props.news}>
        {(news) => (
          <Loading>
            <FriendNewsList news={news()} progress={props.progress} />
          </Loading>
        )}
      </Show>
      <ArtButton
        icon="message"
        title="Chat"
        label={`Send ${props.friend.name} a message`}
        closedMenuId={props.menuId}
        onPress={() => props.controls.openConversation(props.friend.id)}
      />
      <ArtButton
        icon="follow"
        title="Follow"
        label={`Go to the room ${props.friend.name} is in`}
        closedMenuId={props.menuId}
        onPress={() => props.controls.follow(props.friend.id)}
      />
      <ArtButton
        icon="friend-profile"
        title="Profile"
        label={`Profile of ${props.friend.name}`}
        closedMenuId={props.menuId}
        onPress={() => props.onOpenProfile(props.friend.id)}
      />
    </div>
  );
};
