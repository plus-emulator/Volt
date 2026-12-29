import type { Friend, FriendCategory } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { RoomView } from '../room-view.ts';
import { FriendList } from './friend-list.tsx';
import { FriendRequests } from './friend-requests.tsx';
import { PlayerSearch } from './player-search.tsx';

interface FriendsTabsProps {
  readonly controls: FriendsControls;
  readonly categories: readonly FriendCategory[];
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly loadPortrait: RoomView['loadPortrait'];
}

const TABS = [
  { value: 'friends', title: 'My friends' },
  { value: 'requests', title: 'Requests' },
  { value: 'search', title: 'Find players' },
] as const;

export const FriendsTabs = (props: FriendsTabsProps) => {
  const [tab, setTab] = createSignal<(typeof TABS)[number]['value']>('friends');
  const requests = followSource(props.controls.friends, (source) => source.requests);
  return (
    <>
      <TabBar tabs={TABS} chosen={tab()} onChoose={setTab}>
        {(name) => (
          <Show when={name === 'requests'}>
            <CountBadge count={requests().length} label="friend requests" />
          </Show>
        )}
      </TabBar>
      <Switch>
        <Match when={tab() === 'friends'}>
          <FriendList {...props} />
        </Match>
        <Match when={tab() === 'requests'}>
          <FriendRequests requests={requests()} {...props} />
        </Match>
        <Match when={tab() === 'search'}>
          <PlayerSearch {...props} />
        </Match>
      </Switch>
    </>
  );
};
