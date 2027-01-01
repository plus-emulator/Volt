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
  #answersByRequestCode: ReadonlyMap<string, boolean> = new Map();

  get promotions(): readonly HotelPromotion[] {
    return this.#promotions;
  }

  get bonusRare(): BonusRare | undefined {
    return this.#bonusRare;
  }

  hasGivenBadge(requestCode: string): boolean | undefined {
    return this.#answersByRequestCode.get(requestCode);
  }

  listPromotions(promotions: readonly HotelPromotion[]): void {
    this.#promotions = promotions;
    this.announce();
  }

  answerBadgeRequest(requestCode: string, isFulfilled: boolean): void {
    this.#answersByRequestCode = new Map(this.#answersByRequestCode).set(requestCode, isFulfilled);
    this.announce();
  }

  showBonusRare(bonusRare: BonusRare | undefined): void {
    this.#bonusRare = bonusRare;
    this.announce();
  }
}
