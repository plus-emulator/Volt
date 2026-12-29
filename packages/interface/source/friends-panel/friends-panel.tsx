import type { Friend, FriendRefusal } from '@volt/world';
import { createSignal, onCleanup, Show } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { RoomView } from '../room-view.ts';
import { ConversationView } from './conversation-view.tsx';
import styles from './friends-panel.module.css';
import { FriendsTabs } from './friends-tabs.tsx';

interface FriendsPanelProps {
  readonly controls: FriendsControls;
  readonly contributions: Contributions;
  readonly habbicons: HabbiconControls;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
  readonly onReport: (friend: Friend) => void;
  readonly onClose: () => void;
}

const REFUSAL_MESSAGES: Readonly<Record<FriendRefusal, string>> = {
  listFull: 'Your friend list is full. Remove a friend first.',
  blockedByThem: 'This player has blocked you.',
  blockedByYou: 'You have blocked this player.',
  rejected: 'The hotel refused this.',
  notFriend: 'This player is not your friend.',
  offline: 'Your friend is offline.',
  outsideRooms: 'Your friend is not in a room.',
  followingForbidden: 'Your friend does not want to be followed.',
  sameRoom: 'Your friend is in this room.',
};

export const FriendsPanel = (props: FriendsPanelProps) => {
  const { conversations, friends } = props.controls;
  const [notice, setNotice] = createSignal<Notice | undefined>();
  const friendsById = followSource(friends, (source) => source.friendsById);
  const categories = followSource(friends, (source) => source.categories);
  const openFriendId = followSource(conversations, (source) => source.openFriendId);
  const openFriend = () => friendsById().get(openFriendId() ?? 0);

  onCleanup(() => conversations.close());
  onCleanup(
    friends.subscribe((change) => {
      if (change.kind === 'refused') setNotice({ message: REFUSAL_MESSAGES[change.reason] });
    }),
  );

  return (
    <Panel title="Friends" onClose={props.onClose}>
      <div class={styles['friends']}>
        <Show
          when={openFriend()}
          fallback={<FriendsTabs categories={categories()} friendsById={friendsById()} {...props} />}
        >
          {(friend) => <ConversationView friend={friend()} {...props} />}
        </Show>
        <div class={styles['notice']}>
          <FadingNotice notice={notice()} onFade={() => setNotice(undefined)} />
        </div>
      </div>
    </Panel>
  );
};
