import type { Room } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';

export const followRoom = <Value>(room: Room, read: (room: Room) => Value): Accessor<Value> => {
  const [value, setValue] = createSignal<Value>(() => read(room));
  onCleanup(room.subscribe(() => setValue(() => read(room))));
  return value;
};
