import type { Avatar } from '@volt/world';
import { createMemo, createSignal, For, onCleanup } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { FriendRequestCard } from './friend-request-card.tsx';

export interface FriendRequestCardsProps {
  readonly controls: Pick<HotelControls, 'friends' | 'profile' | 'room' | 'view'>;
}

const followPresentSenders = (props: FriendRequestCardsProps, senderIds: () => ReadonlySet<number>) => {
  const isSender = (avatar: Avatar): boolean => avatar.kind === 'player' && senderIds().has(avatar.accountId);
  const [roomVersion, setRoomVersion] = createSignal(0);
  const presentIds = createMemo<ReadonlySet<number>>(() => {
    roomVersion();
    const present = new Set<number>();
    if (senderIds().size === 0) return present;
    for (const avatar of props.controls.room.avatars.values()) if (isSender(avatar)) present.add(avatar.accountId);
    return present;
  });
  onCleanup(
    props.controls.room.subscribe((change) => {
      if (change.kind === 'cleared') setRoomVersion((version) => version + 1);
      if (change.kind !== 'avatar') return;
      const avatar = props.controls.room.avatars.get(change.roomIndex);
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
  const requests = followSource(props.controls.friends.friends, (friends) => friends.requests);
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
          friends={props.controls.friends}
          followAvatar={props.controls.view.followAvatar}
          onOpenProfile={props.controls.profile.commands.open}
          onClose={() => setClosedIds((ids) => new Set(ids).add(request().playerId))}
        />
      )}
    </For>
  );
};
