import type { Price } from './purse.ts';
import { Subscribable } from './subscribable.ts';

export interface TargetedOffer extends Price {
  readonly id: number;
  readonly title: string;
  readonly text: string;
  readonly imagePath: string;
  readonly iconPath: string;
  readonly mostPerPurchase: number;
  readonly endsAt: Date | undefined;
  readonly isMinimized: boolean;
}

export class TargetedOffers extends Subscribable {
  #offer: TargetedOffer | undefined;

  get offer(): TargetedOffer | undefined {
    return this.#offer;
  }

  receive(offer: TargetedOffer | undefined): void {
    const isKnown = offer?.id === this.#offer?.id;
    this.#offer = offer && { ...offer, isMinimized: (isKnown ? this.#offer : offer)?.isMinimized ?? false };
    this.announce();
  }

  minimize(isMinimized: boolean): void {
    if (this.#offer) this.#offer = { ...this.#offer, isMinimized };
    this.announce();
  }
}
