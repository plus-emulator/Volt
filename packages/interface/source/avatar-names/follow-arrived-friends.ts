import type { Avatar, Friends, Room } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';

interface ArrivalSources {
  readonly friends: Friends;
  readonly room: Room;
}

export const ARRIVAL_MILLISECONDS = 8000;
export const FADE_MILLISECONDS = 500;

export const followArrivedFriends = ({ friends, room }: ArrivalSources): Accessor<readonly number[]> => {
  const [arrived, setArrived] = createSignal<readonly number[]>([], { ownedWrite: true });
  const seen = new Set<number>();
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const greet = (avatar: Avatar): void => {
    const { accountId, kind, roomIndex } = avatar;
    if (kind !== 'player' || seen.has(roomIndex) || !friends.friendsById.has(accountId)) return;
    seen.add(roomIndex);
    setArrived((roomIndexes) => [...roomIndexes, roomIndex]);
    const timer = setTimeout(() => {
      timers.delete(timer);
      setArrived((roomIndexes) => roomIndexes.filter((index) => index !== roomIndex));
    }, ARRIVAL_MILLISECONDS + FADE_MILLISECONDS);
    timers.add(timer);
  };
  const look = (roomIndex: number): void => {
    const avatar = room.avatars.get(roomIndex);
    if (avatar) greet(avatar);
    else seen.delete(roomIndex);
  };

  room.avatars.values().forEach(greet);
  onCleanup(
    room.subscribe((change) => {
      if (change.kind === 'avatar') look(change.roomIndex);
    }),
  );
  onCleanup(() => timers.forEach(clearTimeout));
  return arrived;
};
