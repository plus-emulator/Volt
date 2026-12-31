import { Catalogue } from './catalogue.ts';
import type { FurnitureReference } from './furniture.ts';
import { Subscribable } from './subscribable.ts';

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

export class Warehouse extends Subscribable {
  readonly stock = new Catalogue();
  #limit = 0;
  #membershipEndsAt = 0;
  #graceEndsAt = 0;
  #placedCount = 0;
  #hidingPlacement: WarehousePlacement | undefined;

  get limit(): number {
    return this.#limit;
  }

  get isMember(): boolean {
    return this.#membershipEndsAt > 0;
  }

  get membershipEndsAt(): number {
    return this.#membershipEndsAt;
  }

  get graceEndsAt(): number {
    return this.#graceEndsAt;
  }

  get placedCount(): number {
    return this.#placedCount;
  }

  get hidingPlacement(): WarehousePlacement | undefined {
    return this.#hidingPlacement;
  }

  changeLimit(limit: number, membershipEndsAt: number, graceEndsAt: number): void {
    this.#limit = limit;
    this.#membershipEndsAt = membershipEndsAt;
    this.#graceEndsAt = graceEndsAt;
    this.announce();
  }

  countPlaced(placedCount: number): void {
    this.#placedCount = placedCount;
    this.announce();
  }

  questionPlacement(placement: WarehousePlacement): void {
    this.#hidingPlacement = placement;
    this.announce();
  }

  forgetQuestion(): void {
    this.#hidingPlacement = undefined;
    this.announce();
  }
}
