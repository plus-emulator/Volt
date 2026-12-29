import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { FriendEntry, FriendHeading } from './arrange-friends.ts';
import { FriendGroupHeading } from './friend-group-heading.tsx';
import { FriendRow } from './friend-row.tsx';

interface FriendListEntryProps {
  readonly controls: FriendsControls;
  readonly entry: FriendEntry;
  readonly chosenIds: ReadonlySet<number>;
  readonly hasCategoryChosen: (categoryId: number) => boolean;
  readonly onChooseCategory: (categoryId: number) => void;
  readonly countUnread: (friendId: number) => number;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onChoose: (friendId: number) => void;
  readonly onFold: (categoryId: number) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

const readHeading = (entry: FriendEntry): FriendHeading | undefined => ('friendCount' in entry ? entry : undefined);

const readFriend = (entry: FriendEntry): Friend | undefined => ('friendCount' in entry ? undefined : entry);

export const FriendListEntry = (props: FriendListEntryProps) => (
  <>
    <Show when={readHeading(props.entry)}>
      {(heading) => (
        <FriendGroupHeading
          heading={heading()}
          hasEveryoneChosen={props.hasCategoryChosen(heading().categoryId)}
          onFold={() => props.onFold(heading().categoryId)}
          onChooseEveryone={() => props.onChooseCategory(heading().categoryId)}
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
