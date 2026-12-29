import type { FurnitureReference } from './furniture.ts';
import type { GroupLook } from './group.ts';

export interface OwnedFurniture extends FurnitureReference {
  readonly typeId: number;
  readonly category: number;
  readonly state: string;
  readonly wrapping: number;
  readonly groupLook: GroupLook | undefined;
  readonly seedRarity: number | undefined;
  readonly canStack: boolean;
  readonly canTrade: boolean;
  readonly canSell: boolean;
  readonly canRecycle: boolean;
}

const POSTER_CATEGORY = 6;
export const DISC_CATEGORY = 8;

export const findStackKey = ({
  canStack,
  category,
  groupLook,
  id,
  kind,
  seedRarity,
  state,
  typeId,
}: OwnedFurniture): string => {
  if (!canStack) return `${id}`;
  const look = category === POSTER_CATEGORY || category === DISC_CATEGORY ? state : (groupLook?.id ?? seedRarity ?? '');
  return `${kind}:${typeId}:${look}`;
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
