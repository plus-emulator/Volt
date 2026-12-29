import { createMemo, createSignal, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followUnreadCounts } from '../follow-unread-counts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import { FindFriendsTab } from './find-friends-tab.tsx';
import { FriendTab } from './friend-tab.tsx';
import styles from './friend-tabs.module.css';
import { listOnlineFriends } from './list-online-friends.ts';
import { TurnArrow } from './turn-arrow.tsx';

interface FriendTabsProps {
  readonly capacity: number;
  readonly controls: FriendsControls;
  readonly progress: ProgressControls;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onFindFriends: () => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendTabs = (props: FriendTabsProps) => {
  const friendsById = followSource(props.controls.friends, (source) => source.friendsById);
  const newsByFriend = followSource(props.controls.friends, (source) => source.newsByFriend);
  const countUnread = followUnreadCounts(props.controls.conversations);
  const onlineFriends = createMemo(() => listOnlineFriends(friendsById(), countUnread));
  const [wantedPosition, setWantedPosition] = createSignal(0);
  const lastPosition = () => Math.max(0, onlineFriends().length + 1 - props.capacity);
  const position = () => Math.min(wantedPosition(), lastPosition());
  const shownFriends = () => onlineFriends().slice(position(), position() + props.capacity);
  const finderSlots = () =>
    position() === lastPosition() ? Array.from({ length: Math.max(1, props.capacity - shownFriends().length) }) : [];
  const turn = (tabCount: number): void => {
    setWantedPosition(Math.max(0, Math.min(position() + tabCount, lastPosition())));
  };

  return (
    <div class={styles['tabs']}>
      <Show when={lastPosition() > 0}>
        <TurnArrow
          side="previous"
          label="Previous friends"
          isDisabled={position() === 0}
          onPress={() => turn(-props.capacity)}
        />
      </Show>
      <For each={shownFriends()} keyed={({ id }) => id}>
        {(friend) => (
          <FriendTab
            {...props}
            friend={friend()}
            news={newsByFriend().get(friend().id)}
            unreadCount={countUnread(friend().id)}
          />
        )}
      </For>
      <For each={finderSlots()} keyed={false}>
        {() => <FindFriendsTab onPress={props.onFindFriends} />}
      </For>
      <Show when={lastPosition() > 0}>
        <TurnArrow
          side="next"
          label="Next friends"
          isDisabled={position() === lastPosition()}
          onPress={() => turn(props.capacity)}
        />
      </Show>
    </div>
  );
};
