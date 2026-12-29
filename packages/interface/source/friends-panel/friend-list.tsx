import type { Friend, FriendCategory } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { RoomView } from '../room-view.ts';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { arrangeFriends, type FriendHeading } from './arrange-friends.ts';
import styles from './friend-list.module.css';
import { FriendRow } from './friend-row.tsx';
import { type FriendTask, FriendTasks } from './friend-tasks.tsx';

const ROW_HEIGHT = 48;

interface FriendListProps {
  readonly controls: FriendsControls;
  readonly categories: readonly FriendCategory[];
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly loadPortrait: RoomView['loadPortrait'];
}

const readFriend = (entry: Friend | FriendHeading): Friend | undefined => ('heading' in entry ? undefined : entry);

const readHeading = (entry: Friend | FriendHeading): string => ('heading' in entry ? entry.heading : '');

export const FriendList = (props: FriendListProps) => {
  const { conversations } = props.controls;
  const [searchText, setSearchText] = createSignal('');
  const [task, setTask] = createSignal<FriendTask>();
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(new Set());
  const shownFriends = createMemo(() => arrangeFriends(props.friendsById, props.categories, searchText()));
  const findUnreadCount = followSource(
    conversations,
    (source) => (friendId: number) => source.find(friendId).unreadCount,
  );
  const choose = ({ id, isOnline }: Friend): void => {
    if (!task()) props.controls.openConversation(id);
    else if (isOnline || task() === 'removing') setChosenIds((ids) => ids.symmetricDifference(new Set([id])));
  };
  const changeTask = (nextTask: FriendTask | undefined): void => {
    setChosenIds(new Set<number>());
    setTask(nextTask);
  };

  return (
    <>
      <TextField type="search" label="Search your friends" onInput={setSearchText} />
      <div class={styles['list']}>
        <Show
          when={shownFriends().length > 0}
          fallback={<p>{searchText() ? 'No friends found.' : 'You have no friends yet. Find players to ask them.'}</p>}
        >
          <VirtualGrid entries={shownFriends()} cellHeight={ROW_HEIGHT}>
            {(entry) => (
              <Show when={readFriend(entry())} fallback={<h3 class={styles['heading']}>{readHeading(entry())}</h3>}>
                {(friend) => (
                  <FriendRow
                    friend={friend()}
                    unreadCount={findUnreadCount()(friend().id)}
                    isChosen={chosenIds().has(friend().id)}
                    loadPortrait={props.loadPortrait}
                    onChoose={() => choose(friend())}
                  />
                )}
              </Show>
            )}
          </VirtualGrid>
        </Show>
      </div>
      <Show when={props.friendsById.size > 0}>
        <FriendTasks controls={props.controls} task={task()} chosenIds={chosenIds()} onChangeTask={changeTask} />
      </Show>
    </>
  );
};
