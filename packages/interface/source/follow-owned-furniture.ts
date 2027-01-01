import type { Inventory } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';

const UPDATE_PAUSE_MILLISECONDS = 16;

export const followOwnedFurniture = (inventory: Inventory): Accessor<Inventory['furniture']> => {
  const [furniture, setFurniture] = createSignal(() => inventory.furniture, { ownedWrite: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const update = (): void => {
    timer = undefined;
    setFurniture(() => inventory.furniture);
  };
  const stopFollowing = inventory.subscribe(() => {
    timer ??= setTimeout(update, UPDATE_PAUSE_MILLISECONDS);
  });
  onCleanup(() => {
    stopFollowing();
    clearTimeout(timer);
  });
  return furniture;
};
