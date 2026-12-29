import type { Friend, FriendCategory } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followUnreadCounts } from '../follow-unread-counts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { arrangeFriends, findFriends, OFFLINE_CATEGORY, sortFriends } from './arrange-friends.ts';
import { FriendListEntry } from './friend-list-entry.tsx';
import { FriendListFooter } from './friend-list-footer.tsx';
import styles from './friend-list.module.css';

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 20;

interface FriendListProps {
  readonly controls: FriendsControls;
  readonly categories: readonly FriendCategory[];
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly onOpenProfile: (accountId: number) => void;
}

const listFirstFoldedIds = ({ friendsById }: FriendsControls['friends']): ReadonlySet<number> =>
  new Set(friendsById.values().some(({ isOnline }) => isOnline) ? [OFFLINE_CATEGORY.id] : []);

const toggle = (ids: ReadonlySet<number>, id: number): ReadonlySet<number> => ids.symmetricDifference(new Set([id]));

const toggleAll = (ids: ReadonlySet<number>, shownIds: ReadonlySet<number>): ReadonlySet<number> =>
  ids.isSupersetOf(shownIds) ? ids.difference(shownIds) : ids.union(shownIds);

export const FriendList = (props: FriendListProps) => {
  const { conversations, friends } = props.controls;
  const [searchText, setSearchText] = createSignal('');
  const [foldedIds, setFoldedIds] = createSignal(listFirstFoldedIds(friends));
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(new Set());
  const countUnread = followUnreadCounts(conversations);
  const sortedFriends = createMemo(() => sortFriends(props.friendsById));
  const foundFriends = createMemo(() => findFriends(sortedFriends(), searchText()));
  const entries = createMemo(() =>
    arrangeFriends(foundFriends(), {
      categories: props.categories,
      foldedIds: foldedIds(),
      searchText: searchText(),
    }),
  );
  const chosenFriends = () => [...chosenIds()].flatMap((friendId) => props.friendsById.get(friendId) ?? []);

  return (
    <>
      <div class={styles['list']}>
        <Show
          when={props.friendsById.size > 0}
          fallback={<p class={styles['note']}>No friends yet. Look for players under Search.</p>}
        >
          <VirtualGrid entries={entries()} cellHeight={ROW_HEIGHT}>
            {(entry, position) => (
              <FriendListEntry
                {...props}
                entry={entry()}
                isStriped={position % 2 === 0}
                chosenIds={chosenIds()}
                onChooseCategory={(friendIds) => setChosenIds((ids) => toggleAll(ids, friendIds))}
                countUnread={countUnread}
                onChoose={(friendId) => setChosenIds((ids) => toggle(ids, friendId))}
                onFold={(categoryId) => setFoldedIds((ids) => toggle(ids, categoryId))}
              />
            )}
          </VirtualGrid>
        </Show>
      </div>
      <FriendListFooter
        controls={props.controls}
        chosenFriends={chosenFriends()}
        searchText={searchText()}
        onSearch={setSearchText}
        onOpenProfile={props.onOpenProfile}
      />
    </>
  );
};
