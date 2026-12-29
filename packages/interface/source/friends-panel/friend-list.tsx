import type { Friend, FriendCategory } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followUnreadCounts } from '../follow-unread-counts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { RoomView } from '../room-view.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { arrangeFriends, findCategoryIds, OFFLINE_CATEGORY } from './arrange-friends.ts';
import { FriendListEntry } from './friend-list-entry.tsx';
import { FriendListFooter } from './friend-list-footer.tsx';
import styles from './friend-list.module.css';

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 24;

interface FriendListProps {
  readonly controls: FriendsControls;
  readonly categories: readonly FriendCategory[];
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly loadPortrait: RoomView['loadPortrait'];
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
  const entries = createMemo(() =>
    arrangeFriends(props.friendsById, {
      categories: props.categories,
      foldedIds: foldedIds(),
      searchText: searchText(),
    }),
  );
  const findShownIds = (categoryId: number) => findCategoryIds(props.friendsById, searchText(), categoryId);
  const chosenFriends = () => [...chosenIds()].flatMap((friendId) => props.friendsById.get(friendId) ?? []);

  return (
    <>
      <div class={styles['list']}>
        <Show
          when={props.friendsById.size > 0}
          fallback={<p class={styles['note']}>No friends yet. Look for players under Search.</p>}
        >
          <VirtualGrid entries={entries()} cellHeight={ROW_HEIGHT}>
            {(entry) => (
              <FriendListEntry
                {...props}
                entry={entry()}
                chosenIds={chosenIds()}
                hasCategoryChosen={(categoryId) => chosenIds().isSupersetOf(findShownIds(categoryId))}
                onChooseCategory={(categoryId) => setChosenIds((ids) => toggleAll(ids, findShownIds(categoryId)))}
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
        onSearch={setSearchText}
        onOpenProfile={props.onOpenProfile}
      />
    </>
  );
};
