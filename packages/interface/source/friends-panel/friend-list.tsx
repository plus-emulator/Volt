import type { Friend } from '@volt/world';
import { type Accessor, createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followUnreadCounts } from '../follow-unread-counts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import {
  arrangeFriends,
  findFriends,
  type FriendEntry,
  OFFLINE_CATEGORY_ID,
  sortFriends,
  UNSORTED_CATEGORY_ID,
} from './arrange-friends.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendFilterBar } from './friend-filter-bar.tsx';
import { FriendListEntry } from './friend-list-entry.tsx';
import { FriendListFooter } from './friend-list-footer.tsx';
import styles from './friend-list.module.css';

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 20;
const PHONE_ROW_HEIGHT = 57;

interface FriendListProps {
  readonly controls: FriendsControls;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly onOpenProfile: (accountId: number) => void;
}

const listFirstFoldedIds = ({ friendsById }: FriendsControls['friends']): ReadonlySet<number> =>
  new Set(friendsById.values().some(({ isOnline }) => isOnline) ? [OFFLINE_CATEGORY_ID] : []);

const toggle = (ids: ReadonlySet<number>, id: number): ReadonlySet<number> => ids.symmetricDifference(new Set([id]));

const toggleAll = (ids: ReadonlySet<number>, shownIds: ReadonlySet<number>): ReadonlySet<number> =>
  ids.isSupersetOf(shownIds) ? ids.difference(shownIds) : ids.union(shownIds);

const followEntries = (
  props: FriendListProps,
  searchText: Accessor<string>,
  foldedIds: Accessor<ReadonlySet<number>>,
): Accessor<readonly FriendEntry[]> => {
  const readText = useWindowTexts();
  const ownCategories = followSource(props.controls.friends, (friends) => friends.categories);
  const categories = createMemo(() => [
    { id: UNSORTED_CATEGORY_ID, name: readText('friendlist.friends') },
    ...ownCategories(),
    { id: OFFLINE_CATEGORY_ID, name: readText('friendlist.friends.offlinecaption') },
  ]);
  const sortedFriends = createMemo(() => sortFriends(props.friendsById));
  const foundFriends = createMemo(() => findFriends(sortedFriends(), searchText()));
  return createMemo(() =>
    arrangeFriends(foundFriends(), {
      categories: categories(),
      foldedIds: foldedIds(),
      searchText: searchText(),
    }),
  );
};

export const FriendList = (props: FriendListProps) => {
  const { conversations, friends } = props.controls;
  const readText = useWindowTexts();
  const [searchText, setSearchText] = createSignal('');
  const [foldedIds, setFoldedIds] = createSignal(listFirstFoldedIds(friends));
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(new Set());
  const countUnread = followUnreadCounts(conversations);
  const entries = followEntries(props, searchText, foldedIds);
  const chosenFriends = () => [...chosenIds()].flatMap((friendId) => props.friendsById.get(friendId) ?? []);

  return (
    <>
      <Show when={isPhone()}>
        <FriendFilterBar text={searchText()} onSearch={setSearchText} />
      </Show>
      <div class={styles['list']}>
        <Show
          when={props.friendsById.size > 0}
          fallback={<p class={styles['note']}>{readText('friendlist.no.friends.yet')}</p>}
        >
          <VirtualGrid entries={entries()} cellHeight={isPhone() ? PHONE_ROW_HEIGHT : ROW_HEIGHT}>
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
      <Show when={!isPhone() || chosenFriends().length > 0}>
        <FriendListFooter
          controls={props.controls}
          chosenFriends={chosenFriends()}
          searchText={searchText()}
          onSearch={setSearchText}
          onOpenProfile={props.onOpenProfile}
        />
      </Show>
    </>
  );
};
