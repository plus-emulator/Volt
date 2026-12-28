import type { Room } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';

export const followRoom = (room: Room, isTrue: (room: Room) => boolean): Accessor<boolean> => {
  const [hasBecomeTrue, setHasBecomeTrue] = createSignal(isTrue(room));
  onCleanup(room.subscribe(() => setHasBecomeTrue(isTrue(room))));
  return hasBecomeTrue;
};
