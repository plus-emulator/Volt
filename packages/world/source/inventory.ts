import type { FloorFurniture, FurnitureReference } from './furniture.ts';
import type { GroupLook } from './group.ts';
import { Subscribable } from './subscribable.ts';

export interface OwnedFurniture extends FurnitureReference, Pick<FloorFurniture, 'limitedEdition'> {
  readonly typeId: number;
  readonly category: number;
  readonly state: string;
  readonly wrapping: number;
  readonly groupLook: GroupLook | undefined;
  readonly seedRarity: number | undefined;
  readonly canStack: boolean;
  readonly canTrade: boolean;
  readonly canSell: boolean;
  readonly canRecycle: boolean | undefined;
}

const POSTER_CATEGORY = 6;
export const DISC_CATEGORY = 8;
const GROUP_CATEGORY = 17;
const SEED_CATEGORY = 19;

const findStackLook = ({ category, groupLook, seedRarity, state }: OwnedFurniture): string => {
  if (category === SEED_CATEGORY) return String(seedRarity);
  if (category === POSTER_CATEGORY) return state;
  if (category !== GROUP_CATEGORY || !groupLook) return '';
  return `${state}:${groupLook.id}:${groupLook.firstColor}:${groupLook.secondColor}`;
};

export const findStackKey = (owned: OwnedFurniture): string =>
  owned.canStack || owned.category === SEED_CATEGORY
    ? `${owned.kind}:${owned.typeId}:${findStackLook(owned)}`
    : `${owned.id}`;

interface InventoryPage {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly furniture: readonly OwnedFurniture[];
}

export class Inventory extends Subscribable {
  #furniture: ReadonlyMap<number, OwnedFurniture> | undefined;
  #arrivingFurniture: readonly OwnedFurniture[] = [];

  get furniture(): ReadonlyMap<number, OwnedFurniture> | undefined {
    return this.#furniture;
  }

  receivePage({ furniture, pageCount, pageNumber }: InventoryPage): void {
    this.#arrivingFurniture = pageNumber === 0 ? furniture : [...this.#arrivingFurniture, ...furniture];
    if (pageNumber < pageCount - 1) return;
    this.#replace(this.#arrivingFurniture);
    this.#arrivingFurniture = [];
  }

  add(addedFurniture: readonly OwnedFurniture[]): void {
    if (!this.#furniture) return;
    const furniture = new Map(this.#furniture);
    for (const owned of addedFurniture) furniture.set(owned.id, owned);
    this.#keep(furniture);
  }

  remove(removedIds: readonly number[]): void {
    if (!this.#furniture) return;
    const furniture = new Map(this.#furniture);
    for (const id of removedIds) furniture.delete(id);
    this.#keep(furniture);
  }

  #replace(furniture: readonly OwnedFurniture[]): void {
    this.#keep(new Map(furniture.map((owned) => [owned.id, owned])));
  }

  #keep(furniture: ReadonlyMap<number, OwnedFurniture>): void {
    this.#furniture = furniture;
    this.announce();
  }
}
