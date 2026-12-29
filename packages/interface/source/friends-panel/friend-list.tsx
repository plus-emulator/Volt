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
import { InvitationForm } from './invitation-form.tsx';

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
  const [invitedIds, setInvitedIds] = createSignal<ReadonlySet<number> | undefined>();
  const shownFriends = createMemo(() => arrangeFriends(props.friendsById, props.categories, searchText()));
  const findUnreadCount = followSource(
    conversations,
    (source) => (friendId: number) => source.find(friendId).unreadCount,
  );
  const choose = ({ id, isOnline }: Friend): void => {
    if (!invitedIds()) props.controls.openConversation(id);
    else if (isOnline) setInvitedIds((ids) => ids?.symmetricDifference(new Set([id])));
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
                    isChosen={invitedIds()?.has(friend().id) ?? false}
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
        <InvitationForm
          invitedIds={invitedIds()}
          onStart={() => setInvitedIds(new Set<number>())}
          onStop={() => setInvitedIds(undefined)}
          onSend={(text) => props.controls.invite([...(invitedIds() ?? [])], text)}
        />
      </Show>
    </>
  );
};
