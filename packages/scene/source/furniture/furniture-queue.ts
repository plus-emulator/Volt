import type { LookedFurniture } from './play-furniture.ts';

export class FurnitureQueue {
  readonly #changed = new Map<number, LookedFurniture>();
  readonly #added = new Map<number, LookedFurniture>();

  get isEmpty(): boolean {
    return this.#changed.size + this.#added.size === 0;
  }

  get hasChanged(): boolean {
    return this.#changed.size > 0;
  }

  find(id: number): LookedFurniture | undefined {
    return this.#changed.get(id) ?? this.#added.get(id);
  }

  change(looked: LookedFurniture): void {
    this.#changed.set(looked.furniture.id, looked);
  }

  add(looked: LookedFurniture): void {
    this.#added.set(looked.furniture.id, looked);
  }

  delete(id: number): void {
    this.#changed.delete(id);
    this.#added.delete(id);
  }

  clear(): void {
    this.#changed.clear();
    this.#added.clear();
  }

  *takeChanged(): Generator<LookedFurniture> {
    yield* this.#changed.values();
    this.#changed.clear();
  }

  *takeAdded(): Generator<LookedFurniture> {
    for (const [id, looked] of this.#added) {
      this.#added.delete(id);
      yield looked;
    }
  }
}
