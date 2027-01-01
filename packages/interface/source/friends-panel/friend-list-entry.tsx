import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import type { FriendEntry, FriendHeading, FriendPages } from './arrange-friends.ts';
import { FriendGroupHeading } from './friend-group-heading.tsx';
import { FriendPager } from './friend-pager.tsx';
import { FriendRow } from './friend-row.tsx';

interface FriendListEntryProps {
  readonly controls: FriendsControls;
  readonly entry: FriendEntry;
  readonly isStriped: boolean;
  readonly chosenIds: ReadonlySet<number>;
  readonly onChooseCategory: (friendIds: ReadonlySet<number>) => void;
  readonly countUnread: (friendId: number) => number;
  readonly onChoose: (friendId: number) => void;
  readonly onFold: (heading: FriendHeading) => void;
  readonly onTurnPage: (categoryId: number, page: number) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

const readHeading = (entry: FriendEntry): FriendHeading | undefined => ('friendCount' in entry ? entry : undefined);

const readFriend = (entry: FriendEntry): Friend | undefined =>
  'categoryId' in entry && 'motto' in entry ? entry : undefined;

const readPages = (entry: FriendEntry): FriendPages | undefined => ('shownPage' in entry ? entry : undefined);

export const FriendListEntry = (props: FriendListEntryProps) => (
  <>
    <Show when={readHeading(props.entry)}>
      {(heading) => (
        <FriendGroupHeading
          heading={heading()}
          isStriped={props.isStriped}
          hasEveryoneChosen={props.chosenIds.isSupersetOf(heading().friendIds)}
          onFold={() => props.onFold(heading())}
          onChooseEveryone={() => props.onChooseCategory(heading().friendIds)}
        />
      )}
    </Show>
    <Show when={readPages(props.entry)}>
      {(pages) => (
        <FriendPager
          pages={pages()}
          isStriped={props.isStriped}
          onTurn={(page) => props.onTurnPage(pages().categoryId, page)}
        />
      )}
    </Show>
    <Show when={readFriend(props.entry)}>
      {(friend) => (
        <FriendRow
          {...props}
          friend={friend()}
          unreadCount={props.countUnread(friend().id)}
          isChosen={props.chosenIds.has(friend().id)}
          onChoose={() => props.onChoose(friend().id)}
        />
      )}
    </Show>
  </>
);
