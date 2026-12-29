import type { FurnitureReference } from './furniture.ts';

export interface OwnedFurniture extends FurnitureReference {
  readonly typeId: number;
  readonly category: number;
  readonly state: string;
  readonly wrapping: number;
  readonly canStack: boolean;
  readonly canTrade: boolean;
}

const POSTER_CATEGORY = 6;
const GROUP_CATEGORY = 17;

export const findStackKey = ({ canStack, category, id, kind, state, typeId }: OwnedFurniture): string => {
  if (!canStack) return `${id}`;
  const hasOwnLook = category === POSTER_CATEGORY || category === GROUP_CATEGORY;
  return `${kind}:${typeId}:${hasOwnLook ? state : ''}`;
};

interface InventoryPage {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly furniture: readonly OwnedFurniture[];
}

export class Inventory {
  #furniture: ReadonlyMap<number, OwnedFurniture> | undefined;
  #arrivingFurniture: readonly OwnedFurniture[] = [];
  readonly #listeners = new Set<() => void>();

  get furniture(): ReadonlyMap<number, OwnedFurniture> | undefined {
    return this.#furniture;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  receivePage({ furniture, pageCount, pageNumber }: InventoryPage): void {
    this.#arrivingFurniture = pageNumber === 0 ? furniture : [...this.#arrivingFurniture, ...furniture];
    if (pageNumber < pageCount - 1) return;
    this.#replace(this.#arrivingFurniture);
    this.#arrivingFurniture = [];
  }

  add(addedFurniture: readonly OwnedFurniture[]): void {
    if (this.#furniture) this.#replace([...this.#furniture.values(), ...addedFurniture]);
  }

  remove(removedIds: readonly number[]): void {
    if (!this.#furniture) return;
    const removed = new Set(removedIds);
    this.#replace([...this.#furniture.values()].filter(({ id }) => !removed.has(id)));
  }

  #replace(furniture: readonly OwnedFurniture[]): void {
    this.#furniture = new Map(furniture.map((owned) => [owned.id, owned]));
    for (const listener of this.#listeners) listener();
  }
}
