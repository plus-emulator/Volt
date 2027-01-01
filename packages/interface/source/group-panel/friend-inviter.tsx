import type { Friends } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import etchedStyles from '../etched-box/etched-box.module.css';
import { followSource } from '../follow-source.ts';
import { findFriends, sortFriends } from '../friends-panel/arrange-friends.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { SearchBox } from '../search-box/search-box.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './friend-inviter.module.css';
import type { OpenGroupProps } from './group-panel-props.ts';
import { InvitedFriendRow } from './invited-friend-row.tsx';
import { useWindowTexts } from '../window-texts.tsx';

const ROW_HEIGHT = 58;
const LONGEST_NAME = 25;
const PAGE_SIZE = 50;

interface FriendInviterProps extends OpenGroupProps {
  readonly friends: Friends;
  readonly onOpenProfile: (accountId: number) => void;
  readonly onClose: () => void;
}

const INVITER_RULES: WindowRules = { size: [370, 437], place: 'center', margins: [36, 3, 3] };

export const FriendInviter = (props: FriendInviterProps) => {
  const readText = useWindowTexts();
  const friendsById = followSource(props.friends, (source) => source.friendsById);
  const [searchText, setSearchText] = createSignal('');
  const [wantedPage, setWantedPage] = createSignal(0);
  const friends = createMemo(() => findFriends(sortFriends(friendsById()), searchText()));
  const pageCount = () => Math.max(1, Math.ceil(friends().length / PAGE_SIZE));
  const pageNumber = () => Math.min(wantedPage(), pageCount() - 1);
  const shownFriends = createMemo(() => friends().slice(pageNumber() * PAGE_SIZE, (pageNumber() + 1) * PAGE_SIZE));
  const search = (text: string): void => {
    setSearchText(text);
    setWantedPage(0);
  };
  return (
    <Panel title={readText('groups.invite_friends.title')} rules={INVITER_RULES} onClose={() => props.onClose()}>
      <div class={styles['inviter']}>
        <strong class={styles['name']}>{props.details.name}</strong>
        <div class={styles['search']}>
          <SearchBox label={readText('groups.invite_friends.search')} longestText={LONGEST_NAME} onInput={search} />
        </div>
        <div class={[etchedStyles['box'], scrollStyles['thin'], styles['list']]}>
          <Show
            when={friends().length > 0 ? pageNumber() + 1 : 0}
            keyed
            fallback={<p class={styles['empty']}>{readText('groups.invite_friends.empty')}</p>}
          >
            <VirtualGrid entries={shownFriends()} cellHeight={ROW_HEIGHT}>
              {(friend) => (
                <InvitedFriendRow
                  friend={friend()}
                  groupId={props.details.id}
                  controls={props.controls}
                  onOpenProfile={props.onOpenProfile}
                />
              )}
            </VirtualGrid>
          </Show>
        </div>
        <div class={styles['paging']}>
          <PageTurner
            pageNumber={pageNumber()}
            pageCount={pageCount()}
            hotelText={readText('groups.invite_friends.page', { page: pageNumber() + 1, pages: pageCount() })}
            onTurn={setWantedPage}
          />
        </div>
      </div>
    </Panel>
  );
};
