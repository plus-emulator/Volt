import { createMemo, createSignal, For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomView } from '../room-view.ts';
import { FriendRequestCard } from './friend-request-card.tsx';

export interface FriendRequestCardsProps {
  readonly friends: FriendsControls;
  readonly profile: ProfileControls;
  readonly view: RoomView;
  readonly presentIds: ReadonlySet<number>;
}

export const FriendRequestCards = (props: FriendRequestCardsProps) => {
  loadPanelArt('friend-request');
  const requests = followSource(props.friends.friends, (friends) => friends.requests);
  const [closedIds, setClosedIds] = createSignal<ReadonlySet<number>>(new Set());
  const openRequests = createMemo(() =>
    requests().filter(({ playerId }) => props.presentIds.has(playerId) && !closedIds().has(playerId)),
  );
  return (
    <For each={openRequests()} keyed={({ playerId }) => playerId}>
      {(request) => (
        <FriendRequestCard
          request={request()}
          friends={props.friends}
          followAvatar={props.view.followAvatar}
          onOpenProfile={props.profile.open}
          onClose={() => setClosedIds((ids) => new Set(ids).add(request().playerId))}
        />
      )}
    </For>
  );
};
