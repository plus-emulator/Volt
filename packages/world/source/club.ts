import type { CatalogueOffer } from './catalogue.ts';
import { Subscribable } from './subscribable.ts';

export interface Membership {
  readonly minutesLeft: number;
  readonly elapsedDays: number;
}

export interface ClubOffer extends CatalogueOffer {
  readonly months: number;
  readonly extraDays: number;
  readonly endsOn: Date;
}

export interface ClubGift {
  readonly offer: CatalogueOffer;
  readonly neededDays: number;
  readonly isUnlocked: boolean;
}

interface ClubGifts {
  readonly gifts: readonly ClubGift[];
  readonly availableCount: number;
  readonly daysUntilNext: number;
}

export interface Payday {
  readonly streakDays: number;
  readonly joinedOn: string;
  readonly rewardShare: number;
  readonly spentCredits: number;
  readonly streakBonus: number;
  readonly spendingBonus: number;
  readonly rewardedCredits: number;
  readonly missedCredits: number;
  readonly minutesUntilPayday: number;
}

type ClubChange = 'described' | 'offersListed' | 'giftsListed' | 'giftTaken' | 'paydayDescribed';

export class Club extends Subscribable<[ClubChange]> {
  #membership: Membership | undefined;
  #offers: readonly ClubOffer[] | undefined;
  #gifts: ClubGifts | undefined;
  #payday: Payday | undefined;

  get membership(): Membership | undefined {
    return this.#membership;
  }

  get hasTimeLeft(): boolean {
    return (this.#membership?.minutesLeft ?? 0) > 0;
  }

  get offers(): readonly ClubOffer[] | undefined {
    return this.#offers;
  }

  get gifts(): ClubGifts | undefined {
    return this.#gifts;
  }

  get payday(): Payday | undefined {
    return this.#payday;
  }

  describe(membership: Membership): void {
    this.#membership = membership;
    this.announce('described');
  }

  listOffers(offers: readonly ClubOffer[]): void {
    this.#offers = offers;
    this.announce('offersListed');
  }

  listGifts(gifts: ClubGifts): void {
    this.#gifts = gifts;
    this.announce('giftsListed');
  }

  takeGift(): void {
    this.announce('giftTaken');
  }

  describePayday(payday: Payday): void {
    this.#payday = payday;
    this.announce('paydayDescribed');
  }
}
