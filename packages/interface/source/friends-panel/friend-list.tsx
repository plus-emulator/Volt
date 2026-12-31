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
  type FriendHeading,
  OFFLINE_CATEGORY_ID,
  sortFriends,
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

interface FriendListProps {
  readonly controls: FriendsControls;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly onOpenProfile: (accountId: number) => void;
}

const createArrangement = (
  props: FriendListProps,
  searchText: Accessor<string>,
  onHide: (friendIds: ReadonlySet<number>) => void,
) => {
  const [foldedIds, setFoldedIds] = createSignal<ReadonlySet<number>>(new Set([OFFLINE_CATEGORY_ID]));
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
      searchText: searchText(),
    }),
  );
  const fold = ({ categoryId, friendIds, isFolded }: FriendHeading): void => {
    setFoldedIds((ids) => ids.symmetricDifference(new Set([categoryId])));
    if (!isFolded) onHide(friendIds);
  };
  return { entries, fold };
};

export const FriendList = (props: FriendListProps) => {
  const { conversations } = props.controls;
  const readText = useWindowTexts();
  const [searchText, setSearchText] = createSignal('');
  const choice = createFriendChoice(() => props.friendsById);
  const countUnread = followUnreadCounts(conversations);
  const { entries, fold } = createArrangement(props, searchText, choice.leaveOut);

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
                chosenIds={choice.chosenIds()}
                onChooseCategory={choice.toggleAll}
                countUnread={countUnread}
                onChoose={choice.toggle}
                onFold={fold}
              />
            )}
          </VirtualGrid>
        </Show>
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
