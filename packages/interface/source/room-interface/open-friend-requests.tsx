import type { Avatar, Room } from '@volt/world';
import { createMemo, createSignal, lazy, onCleanup } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendRequestCardsProps } from '../friend-request-card/friend-request-cards.tsx';

const FriendRequestCards = lazy(() => import('../friend-request-card/friend-request-cards.tsx'), {
  export: 'FriendRequestCards',
});

interface OpenFriendRequestsProps extends Omit<FriendRequestCardsProps, 'presentIds'> {
  readonly room: Room;
}

export const OpenFriendRequests = (props: OpenFriendRequestsProps) => {
  const senderIds = followSource(
    props.friends.friends,
    ({ requests }) => new Set(requests.map(({ playerId }) => playerId)),
  );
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
  return (
    <LoadedPanel when={presentIds().size > 0}>
      <FriendRequestCards {...props} presentIds={presentIds()} />
    </LoadedPanel>
  );
};
