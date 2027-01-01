import type { Friend } from '@volt/world';
import { type Accessor, createMemo, createSignal, Show, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followUnreadCounts } from '../follow-unread-counts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import {
  arrangeFriends,
  findFriends,
  FRIENDS_PER_PAGE,
  type FriendHeading,
  OFFLINE_CATEGORY_ID,
  sortFriends,
  stripeEntries,
  UNSORTED_CATEGORY_ID,
} from './arrange-friends.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createFriendChoice } from './create-friend-choice.ts';
import { FriendFilterBar } from './friend-filter-bar.tsx';
import { FriendListEntry } from './friend-list-entry.tsx';
import { FriendListFooter } from './friend-list-footer.tsx';
import styles from './friend-list.module.css';

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 20;
const PHONE_ROW_HEIGHT = 57;
const PAGE_SIZE = matchMedia('(pointer: coarse)').matches ? Number.POSITIVE_INFINITY : FRIENDS_PER_PAGE;

interface FriendListProps {
  readonly controls: FriendsControls;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly onOpenProfile: (accountId: number) => void;
}

const chooseFoldedIds = (friendsById: ReadonlyMap<number, Friend>): ReadonlySet<number> =>
  new Set([...friendsById.values()].some(({ isOnline }) => isOnline) ? [OFFLINE_CATEGORY_ID] : []);

const createArrangement = (
  props: FriendListProps,
  searchText: Accessor<string>,
  onHide: (friendIds: ReadonlySet<number>) => void,
) => {
  const [foldedIds, setFoldedIds] = createSignal(untrack(() => chooseFoldedIds(props.friendsById)));
  const [pagesByCategory, setPagesByCategory] = createSignal<ReadonlyMap<number, number>>(new Map());
  const readText = useWindowTexts();
  const ownCategories = followSource(props.controls.friends, (friends) => friends.categories);
  const categories = createMemo(() => [
    { id: UNSORTED_CATEGORY_ID, name: readText('friendlist.friends') },
    ...ownCategories(),
    { id: OFFLINE_CATEGORY_ID, name: readText('friendlist.friends.offlinecaption') },
  ]);
  const sortedFriends = createMemo(() => sortFriends(props.friendsById));
  const foundFriends = createMemo(() => findFriends(sortedFriends(), searchText()));
  const entries = createMemo(() =>
    arrangeFriends(foundFriends(), {
      categories: categories(),
      foldedIds: foldedIds(),
      pagesByCategory: pagesByCategory(),
      pageSize: PAGE_SIZE,
    }),
  );
  const stripes = createMemo(() => stripeEntries(entries()));
  const fold = ({ categoryId, friendIds, isFolded }: FriendHeading): void => {
    setFoldedIds((ids) => ids.symmetricDifference(new Set([categoryId])));
    if (!isFolded) onHide(friendIds);
  };
  const turnPage = (categoryId: number, page: number): void => {
    setPagesByCategory((pages) => new Map(pages).set(categoryId, page));
  };
  return { entries, stripes, fold, turnPage };
};

export const FriendList = (props: FriendListProps) => {
  const { conversations } = props.controls;
  const [searchText, setSearchText] = createSignal('');
  const choice = createFriendChoice(() => props.friendsById);
  const countUnread = followUnreadCounts(conversations);
  const { entries, stripes, fold, turnPage } = createArrangement(props, searchText, choice.leaveOut);

  return (
    <>
      <Show when={isPhone()}>
        <FriendFilterBar text={searchText()} onSearch={setSearchText} />
      </Show>
      <div class={styles['list']}>
        <VirtualGrid entries={entries()} cellHeight={isPhone() ? PHONE_ROW_HEIGHT : ROW_HEIGHT}>
          {(entry, position) => (
            <FriendListEntry
              {...props}
              entry={entry()}
              isStriped={stripes()[position] === true}
              chosenIds={choice.chosenIds()}
              onChooseCategory={choice.toggleAll}
              countUnread={countUnread}
              onChoose={choice.toggle}
              onFold={fold}
              onTurnPage={turnPage}
            />
          )}
        </VirtualGrid>
      </div>
      <Show when={!isPhone() || choice.chosenFriends().length > 0}>
        <FriendListFooter
          controls={props.controls}
          friendsById={props.friendsById}
          chosenFriends={choice.chosenFriends()}
          searchText={searchText()}
          onSearch={setSearchText}
          onOpenProfile={props.onOpenProfile}
        />
      </Show>
    </>
  );
};
