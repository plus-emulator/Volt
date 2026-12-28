import type { FloorFurniture, Room } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';

export class FurnitureSelection {
  readonly furniture: Accessor<FloorFurniture | undefined>;
  readonly #setFurniture: Setter<FloorFurniture | undefined>;
  readonly #room: Room;
  #selectedId: number | undefined;

  constructor(room: Room) {
    this.#room = room;
    [this.furniture, this.#setFurniture] = createSignal<FloorFurniture>();
    room.subscribe((change) => {
      if (change.kind === 'cleared') this.select(undefined);
      if (change.kind === 'floorFurniture' && change.id === this.#selectedId) this.select(change.id);
    });
  }

  select(id: number | undefined): void {
    const furniture = id === undefined ? undefined : this.#room.floorFurniture.get(id);
    this.#selectedId = furniture?.id;
    this.#setFurniture(furniture);
  }
}
