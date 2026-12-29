import type { Price } from './purse.ts';

export interface TargetedOffer extends Price {
  readonly id: number;
  readonly title: string;
  readonly text: string;
  readonly imagePath: string;
  readonly mostPerPurchase: number;
  readonly endsAt: Date | undefined;
  readonly isMinimized: boolean;
}

export class TargetedOffers {
  #offer: TargetedOffer | undefined;
  readonly #listeners = new Set<() => void>();

  get offer(): TargetedOffer | undefined {
    return this.#offer;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  receive(offer: TargetedOffer | undefined): void {
    const isKnown = offer?.id === this.#offer?.id;
    this.#offer = offer && { ...offer, isMinimized: (isKnown ? this.#offer : offer)?.isMinimized ?? false };
    this.#announce();
  }

  minimize(isMinimized: boolean): void {
    if (this.#offer) this.#offer = { ...this.#offer, isMinimized };
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
