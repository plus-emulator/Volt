import type { FurnitureReference } from './furniture.ts';
import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export class VariableRemoval extends Subscribable {
  #furniture: FurnitureReference | undefined;

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.forget();
    });
  }

  get furniture(): FurnitureReference | undefined {
    return this.#furniture;
  }

  ask(furniture: FurnitureReference): void {
    this.#furniture = furniture;
    this.announce();
  }

  forget(): void {
    if (!this.#furniture) return;
    this.#furniture = undefined;
    this.announce();
  }
}
