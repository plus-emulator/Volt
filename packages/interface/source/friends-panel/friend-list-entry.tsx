import { Match, Switch } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import type { FriendEntry, FriendHeading } from './arrange-friends.ts';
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

export const FriendListEntry = (props: FriendListEntryProps) => (
  <Switch>
    <Match when={props.entry.kind === 'heading' && props.entry.heading}>
      {(heading) => (
        <FriendGroupHeading
          heading={heading()}
          isStriped={props.isStriped}
          hasEveryoneChosen={props.chosenIds.isSupersetOf(heading().friendIds)}
          onFold={() => props.onFold(heading())}
          onChooseEveryone={() => props.onChooseCategory(heading().friendIds)}
        />
      )}
    </Match>
    <Match when={props.entry.kind === 'pages' && props.entry.pages}>
      {(pages) => (
        <FriendPager
          pages={pages()}
          isStriped={props.isStriped}
          onTurn={(page) => props.onTurnPage(pages().categoryId, page)}
        />
      )}
    </Match>
    <Match when={props.entry.kind === 'friend' && props.entry.friend}>
      {(friend) => (
        <FriendRow
          {...props}
          friend={friend()}
          unreadCount={props.countUnread(friend().id)}
          isChosen={props.chosenIds.has(friend().id)}
          onChoose={() => props.onChoose(friend().id)}
        />
      )}
    </Match>
  </Switch>
);
