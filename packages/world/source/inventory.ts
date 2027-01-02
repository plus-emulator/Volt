import type { FloorFurniture, FurnitureReference } from './furniture.ts';
import type { GroupLook } from './group.ts';
import { Subscribable } from './subscribable.ts';

export interface OwnedFurniture extends FurnitureReference, Pick<FloorFurniture, 'limitedEdition' | 'rental'> {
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

export const NOTE_CATEGORY = 5;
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

const canShareStack = ({ canStack, category, rental }: OwnedFurniture): boolean =>
  !rental && (canStack || category === SEED_CATEGORY);

export const findStackKey = (owned: OwnedFurniture): string =>
  canShareStack(owned) ? `${owned.kind}:${owned.typeId}:${findStackLook(owned)}` : `${owned.id}`;

interface InventoryPage {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly furniture: readonly OwnedFurniture[];
}

export class Inventory extends Subscribable {
  #furniture: Map<number, OwnedFurniture> | undefined;
  #isShared = false;
  #arrivingFurniture: readonly OwnedFurniture[] = [];

  get furniture(): ReadonlyMap<number, OwnedFurniture> | undefined {
    this.#isShared = true;
    return this.#furniture;
  }

  find(furnitureId: number): OwnedFurniture | undefined {
    return this.#furniture?.get(furnitureId);
  }

  receivePage({ furniture, pageCount, pageNumber }: InventoryPage): void {
    this.#arrivingFurniture = pageNumber === 0 ? furniture : [...this.#arrivingFurniture, ...furniture];
    if (pageNumber < pageCount - 1) return;
    this.#furniture = new Map(this.#arrivingFurniture.map((owned) => [owned.id, owned]));
    this.#isShared = false;
    this.#arrivingFurniture = [];
    this.announce();
  }

  add(addedFurniture: readonly OwnedFurniture[]): void {
    this.#change((furniture) => {
      for (const owned of addedFurniture) furniture.set(owned.id, owned);
    });
  }

  remove(removedIds: readonly number[]): void {
    this.#change((furniture) => {
      for (const id of removedIds) furniture.delete(id);
    });
  }

  #change(apply: (furniture: Map<number, OwnedFurniture>) => void): void {
    if (!this.#furniture) return;
    if (this.#isShared) this.#furniture = new Map(this.#furniture);
    this.#isShared = false;
    apply(this.#furniture);
    this.announce();
  }
}
