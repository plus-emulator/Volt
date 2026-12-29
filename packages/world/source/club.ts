import type { CatalogueOffer } from './catalogue.ts';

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
  readonly rewardShare: number;
  readonly spentCredits: number;
  readonly streakBonus: number;
  readonly spendingBonus: number;
  readonly rewardedCredits: number;
  readonly missedCredits: number;
  readonly minutesUntilPayday: number;
}

type ClubChange = 'described' | 'offersListed' | 'giftsListed' | 'giftTaken' | 'paydayDescribed';

export class Club {
  #membership: Membership | undefined;
  #offers: readonly ClubOffer[] | undefined;
  #gifts: ClubGifts | undefined;
  #payday: Payday | undefined;
  readonly #listeners = new Set<(change: ClubChange) => void>();

  get membership(): Membership | undefined {
    return this.#membership;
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

  subscribe(listener: (change: ClubChange) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  describe(membership: Membership): void {
    this.#membership = membership;
    this.#announce('described');
  }

  listOffers(offers: readonly ClubOffer[]): void {
    this.#offers = offers;
    this.#announce('offersListed');
  }

  listGifts(gifts: ClubGifts): void {
    this.#gifts = gifts;
    this.#announce('giftsListed');
  }

  takeGift(): void {
    this.#announce('giftTaken');
  }

  describePayday(payday: Payday): void {
    this.#payday = payday;
    this.#announce('paydayDescribed');
  }

  #announce(change: ClubChange): void {
    for (const listener of this.#listeners) listener(change);
  }
}
