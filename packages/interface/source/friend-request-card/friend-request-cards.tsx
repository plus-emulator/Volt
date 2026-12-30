import type { Avatar, Room } from '@volt/world';
import { createMemo, createSignal, For, onCleanup } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomView } from '../room-view.ts';
import { FriendRequestCard } from './friend-request-card.tsx';

export interface FriendRequestCardsProps {
  readonly friends: FriendsControls;
  readonly profile: ProfileControls;
  readonly room: Room;
  readonly view: RoomView;
}

const followPresentSenders = (props: FriendRequestCardsProps, senderIds: () => ReadonlySet<number>) => {
  const isSender = (avatar: Avatar): boolean => avatar.kind === 'player' && senderIds().has(avatar.accountId);
  const [roomVersion, setRoomVersion] = createSignal(0);
  const presentIds = createMemo<ReadonlySet<number>>(() => {
    roomVersion();
    const present = new Set<number>();
    if (senderIds().size === 0) return present;
    for (const avatar of props.room.avatars.values()) if (isSender(avatar)) present.add(avatar.accountId);
    return present;
  });
  onCleanup(
    props.room.subscribe((change) => {
      if (change.kind === 'cleared') setRoomVersion((version) => version + 1);
      if (change.kind !== 'avatar') return;
      const avatar = props.room.avatars.get(change.roomIndex);
      const hasPresenceChanged = avatar
        ? isSender(avatar) !== presentIds().has(avatar.accountId)
        : presentIds().size > 0;
      if (hasPresenceChanged) setRoomVersion((version) => version + 1);
    }),
  );
  return presentIds;
};

export const FriendRequestCards = (props: FriendRequestCardsProps) => {
  loadPanelArt('friend-request');
  const requests = followSource(props.friends.friends, (friends) => friends.requests);
  const senderIds = createMemo(() => new Set(requests().map(({ playerId }) => playerId)));
  const presentIds = followPresentSenders(props, senderIds);
  const [closedIds, setClosedIds] = createSignal<ReadonlySet<number>>(new Set());
  const openRequests = createMemo(() =>
    requests().filter(({ playerId }) => presentIds().has(playerId) && !closedIds().has(playerId)),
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
