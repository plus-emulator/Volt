import type { FloorFurniture, FurnitureReference } from './furniture.ts';
import type { Price } from './purse.ts';
import { Subscribable } from './subscribable.ts';

export interface Rental {
  readonly seconds: number;
  readonly endsAt: number | undefined;
}

export interface RentQuestion {
  readonly furniture: FurnitureReference;
  readonly place: 'room' | 'inventory';
  readonly className: string;
  readonly isBuyout: boolean;
}

const RENTER_PROPERTY = 'renterId';

export const isRentableSpace = ({ properties }: Pick<FloorFurniture, 'properties'>): boolean =>
  properties.has(RENTER_PROPERTY);

export const readRenterId = ({ properties }: Pick<FloorFurniture, 'properties'>): number =>
  Number(properties.get(RENTER_PROPERTY)) || 0;

export class Rentals extends Subscribable {
  #question: RentQuestion | undefined;
  #price: Price | undefined;

  get question(): RentQuestion | undefined {
    return this.#question;
  }

  get price(): Price | undefined {
    return this.#price;
  }

  ask(question: RentQuestion | undefined): void {
    this.#question = question;
    this.#price = undefined;
    this.announce();
  }

  quote(price: Price): void {
    this.#price = price;
    this.announce();
  }
}
