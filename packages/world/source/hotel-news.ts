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

export class HotelNews {
  #promotions: readonly HotelPromotion[] = [];
  #bonusRare: BonusRare | undefined;
  readonly #listeners = new Set<() => void>();

  get promotions(): readonly HotelPromotion[] {
    return this.#promotions;
  }

  get bonusRare(): BonusRare | undefined {
    return this.#bonusRare;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  listPromotions(promotions: readonly HotelPromotion[]): void {
    this.#promotions = promotions;
    this.#announce();
  }

  showBonusRare(bonusRare: BonusRare | undefined): void {
    this.#bonusRare = bonusRare;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
