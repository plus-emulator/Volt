import type { SelectedFurniture } from '@volt/interface';
import type { FurnitureReference, Room } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';

export class FurnitureSelection {
  readonly furniture: Accessor<SelectedFurniture | undefined>;
  readonly #setFurniture: Setter<SelectedFurniture | undefined>;
  readonly #room: Room;
  #selected: FurnitureReference | undefined;

  constructor(room: Room) {
    this.#room = room;
    [this.furniture, this.#setFurniture] = createSignal<SelectedFurniture>();
    room.subscribe((change) => {
      if (change.kind === 'cleared' || change.kind === 'furniture') this.#dropRemoved();
    });
  }

  select(reference: FurnitureReference | undefined): void {
    const furniture = reference && this.#room.findFurniture(reference);
    this.#selected = furniture && reference;
    this.#setFurniture(furniture && reference && { ...reference, typeId: furniture.typeId });
  }

  #dropRemoved(): void {
    if (this.#selected && !this.#room.findFurniture(this.#selected)) this.select(undefined);
  }
}
