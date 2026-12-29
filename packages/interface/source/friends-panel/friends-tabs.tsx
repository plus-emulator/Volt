import type { Friend, FriendCategory } from '@volt/world';
import { createSignal, For, Match, Show, Switch } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { FriendList } from './friend-list.tsx';
import { FriendRequests } from './friend-requests.tsx';
import styles from './friends-tabs.module.css';
import { PlayerSearch } from './player-search.tsx';

interface FriendsTabsProps {
  readonly controls: FriendsControls;
  readonly categories: readonly FriendCategory[];
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly loadPortrait: RoomView['loadPortrait'];
}

const TABS = [
  { name: 'friends', title: 'My friends' },
  { name: 'requests', title: 'Requests' },
  { name: 'search', title: 'Find players' },
] as const;

export const FriendsTabs = (props: FriendsTabsProps) => {
  const [tab, setTab] = createSignal<(typeof TABS)[number]['name']>('friends');
  const requests = followSource(props.controls.friends, (source) => source.requests);
  return (
    <>
      <div class={styles['tabs']}>
        <For each={TABS}>
          {({ name, title }) => (
            <PushButton isPressed={tab() === name} onPress={() => setTab(name)}>
              {title}
              <Show when={name === 'requests'}>
                <CountBadge count={requests().length} label="friend requests" />
              </Show>
            </PushButton>
          )}
        </For>
      </div>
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
