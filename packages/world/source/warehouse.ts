import { Catalogue } from './catalogue.ts';
import type { FurnitureReference } from './furniture.ts';

export interface WarehouseFurniture extends Pick<FurnitureReference, 'kind'> {
  readonly offerId: number;
  readonly typeId: number;
  readonly variant: string;
  readonly rotation?: number | undefined;
  readonly state?: string | undefined;
  readonly height?: number | undefined;
}

export interface WarehousePlacement {
  readonly pageId: number;
  readonly offerId: number;
  readonly variant: string;
  readonly spot:
    | { readonly kind: 'floor'; readonly x: number; readonly y: number; readonly rotation: number }
    | { readonly kind: 'wall'; readonly wallPosition: string };
}

export class Warehouse {
  readonly stock = new Catalogue();
  #limit = 0;
  #placedCount = 0;
  #hidingPlacement: WarehousePlacement | undefined;
  readonly #listeners = new Set<() => void>();

  get limit(): number {
    return this.#limit;
  }

  get placedCount(): number {
    return this.#placedCount;
  }

  get hidingPlacement(): WarehousePlacement | undefined {
    return this.#hidingPlacement;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  changeLimit(limit: number): void {
    this.#limit = limit;
    this.#announce();
  }

  countPlaced(placedCount: number): void {
    this.#placedCount = placedCount;
    this.#announce();
  }

  questionPlacement(placement: WarehousePlacement): void {
    this.#hidingPlacement = placement;
    this.#announce();
  }

  forgetQuestion(): void {
    this.#hidingPlacement = undefined;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
