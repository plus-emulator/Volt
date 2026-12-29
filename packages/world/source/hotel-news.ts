import { Subscribable } from './subscribable.ts';

export interface HotelPromotion {
  readonly id: number;
  readonly title: string;
  readonly text: string;
  readonly buttonText: string;
  readonly link: string;
  readonly imagePath: string;
}

export interface BonusRare {
  readonly className: string;
  readonly credits: number;
  readonly creditsLeft: number;
}

export class HotelNews extends Subscribable {
  #promotions: readonly HotelPromotion[] = [];
  #bonusRare: BonusRare | undefined;

  get promotions(): readonly HotelPromotion[] {
    return this.#promotions;
  }

  get bonusRare(): BonusRare | undefined {
    return this.#bonusRare;
  }

  listPromotions(promotions: readonly HotelPromotion[]): void {
    this.#promotions = promotions;
    this.announce();
  }

  showBonusRare(bonusRare: BonusRare | undefined): void {
    this.#bonusRare = bonusRare;
    this.announce();
  }
}
