import type { FurnitureReference } from './furniture.ts';

export interface MarketplaceRules {
  readonly isOpen: boolean;
  readonly lowestPrice: number;
  readonly highestPrice: number;
  readonly offerHours: number;
  readonly averageDays: number;
  readonly feePercent: number;
  readonly halfFeePrice: number;
}

export interface MarketFurniture extends Pick<FurnitureReference, 'kind'> {
  readonly typeId: number;
  readonly state: string;
  readonly editionNumber: number;
}

export interface MarketOffer {
  readonly id: number;
  readonly furniture: MarketFurniture;
  readonly price: number;
  readonly averagePrice: number;
  readonly offerCount: number;
}

export interface OwnMarketOffer {
  readonly id: number;
  readonly furniture: MarketFurniture;
  readonly price: number;
  readonly status: 'open' | 'sold' | 'expired';
  readonly minutesLeft: number;
}

interface MarketDay {
  readonly dayOffset: number;
  readonly averagePrice: number;
  readonly soldCount: number;
}

export interface MarketHistory extends Pick<MarketFurniture, 'kind' | 'typeId'> {
  readonly averagePrice: number;
  readonly lowestPrice: number;
  readonly offerCount: number;
  readonly dayCount: number;
  readonly days: readonly MarketDay[];
}

export interface MarketSearch {
  readonly query: string;
  readonly lowestPrice: number | undefined;
  readonly highestPrice: number | undefined;
  readonly order: 'cheapest' | 'dearest';
}

export interface NewMarketOffer extends Pick<MarketFurniture, 'kind'> {
  readonly price: number;
  readonly furnitureIds: readonly number[];
}

export type MarketPurchaseRefusal = 'gone' | 'replaced' | 'credits' | 'refused';

export type SellingRefusal = 'locked' | 'forbidden';

export type MarketChange =
  | { readonly kind: 'described' | 'offersFound' | 'ownListed' | 'historyShown' | 'sellingChecked' }
  | { readonly kind: 'purchaseAnswered'; readonly refusal: MarketPurchaseRefusal | undefined }
  | { readonly kind: 'offerPlaced'; readonly isAccepted: boolean }
  | { readonly kind: 'offerCancelled'; readonly isAccepted: boolean };

export const MOST_PER_MARKET_OFFER = 500;

const ROUNDING_STEPS = 1000;

export const findMarketFee = (
  { feePercent, halfFeePrice }: Pick<MarketplaceRules, 'feePercent' | 'halfFeePrice'>,
  price: number,
): number =>
  Math.ceil(Math.round(ROUNDING_STEPS * price * (feePercent / 100 + (0.5 * price) / halfFeePrice)) / ROUNDING_STEPS);

export class Marketplace {
  #rules: MarketplaceRules | undefined;
  #offers: readonly MarketOffer[] | undefined;
  #offerCount = 0;
  #ownOffers: readonly OwnMarketOffer[] | undefined;
  #proceeds = 0;
  #history: MarketHistory | undefined;
  #sellingRefusal: SellingRefusal | undefined;
  #hasDelivered = false;
  readonly #listeners = new Set<(change: MarketChange) => void>();

  get rules(): MarketplaceRules | undefined {
    return this.#rules;
  }

  get offers(): readonly MarketOffer[] | undefined {
    return this.#offers;
  }

  get offerCount(): number {
    return this.#offerCount;
  }

  get ownOffers(): readonly OwnMarketOffer[] | undefined {
    return this.#ownOffers;
  }

  get proceeds(): number {
    return this.#proceeds;
  }

  get history(): MarketHistory | undefined {
    return this.#history;
  }

  get sellingRefusal(): SellingRefusal | undefined {
    return this.#sellingRefusal;
  }

  subscribe(listener: (change: MarketChange) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  describe(rules: MarketplaceRules): void {
    this.#rules = rules;
    this.#announce({ kind: 'described' });
  }

  findOffers(offers: readonly MarketOffer[], offerCount: number): void {
    this.#offers = offers;
    this.#offerCount = offerCount;
    this.#announce({ kind: 'offersFound' });
  }

  listOwn(ownOffers: readonly OwnMarketOffer[], proceeds: number): void {
    this.#ownOffers = ownOffers;
    this.#proceeds = proceeds;
    this.#announce({ kind: 'ownListed' });
  }

  showHistory(history: MarketHistory): void {
    this.#history = history;
    this.#announce({ kind: 'historyShown' });
  }

  checkSelling(refusal: SellingRefusal | undefined): void {
    this.#sellingRefusal = refusal;
    this.#announce({ kind: 'sellingChecked' });
  }

  startPurchase(): void {
    this.#hasDelivered = false;
  }

  deliver(): void {
    this.#hasDelivered = true;
  }

  settlePurchase(): void {
    this.refusePurchase(this.#hasDelivered ? undefined : 'refused');
  }

  refusePurchase(refusal: MarketPurchaseRefusal | undefined): void {
    this.#announce({ kind: 'purchaseAnswered', refusal });
  }

  answerPlacement(isAccepted: boolean): void {
    this.#announce({ kind: 'offerPlaced', isAccepted });
  }

  answerCancellation(isAccepted: boolean): void {
    this.#announce({ kind: 'offerCancelled', isAccepted });
  }

  #announce(change: MarketChange): void {
    for (const listener of this.#listeners) listener(change);
  }
}
