import { Subscribable } from './subscribable.ts';

interface NewcomerGiftProduct {
  readonly code: string;
  readonly textKey: string;
}

interface NewcomerGift {
  readonly picture: string;
  readonly products: readonly NewcomerGiftProduct[];
}

export interface NewcomerGiftStep {
  readonly day: number;
  readonly step: number;
  readonly gifts: readonly NewcomerGift[];
}

export class NewcomerGifts extends Subscribable {
  #steps: readonly NewcomerGiftStep[] = [];
  #hasMissedGifts = false;

  get steps(): readonly NewcomerGiftStep[] {
    return this.#steps;
  }

  get hasMissedGifts(): boolean {
    return this.#hasMissedGifts;
  }

  offer(steps: readonly NewcomerGiftStep[]): void {
    this.#steps = steps.filter(({ gifts }) => gifts.length > 0);
    this.announce();
  }

  offerMissed(hasMissedGifts: boolean): void {
    this.#hasMissedGifts = hasMissedGifts;
    this.announce();
  }
}
