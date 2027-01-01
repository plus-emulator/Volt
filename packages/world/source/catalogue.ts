import { forgetOldest } from './forget-oldest.ts';
import type { GiftOrder, WrappingOptions } from './gift-order.ts';
import type { Price } from './purse.ts';
import { Subscribable } from './subscribable.ts';

export interface CatalogueNode {
  readonly pageId: number;
  readonly title: string;
  readonly link: string;
  readonly iconNumber: number;
  readonly isVisible: boolean;
  readonly offerIds: readonly number[];
  readonly children: readonly CatalogueNode[];
}

export interface CatalogueProduct {
  readonly kind: 'floor' | 'wall' | 'effect' | 'badge' | 'bot' | 'pet' | 'habbicon';
  readonly typeId: number;
  readonly variant: string;
  readonly quantity: number;
  readonly limitedEdition: { readonly size: number; readonly remaining: number } | undefined;
}

export interface CatalogueOffer extends Price {
  readonly id: number;
  readonly productCode: string;
  readonly products: readonly CatalogueProduct[];
  readonly clubLevel: number;
  readonly canGift: boolean;
  readonly canChooseQuantity: boolean;
  readonly imagePath: string;
}

export interface CataloguePromotion {
  readonly position: number;
  readonly title: string;
  readonly imagePath: string;
  readonly pageLink: string;
}

export interface CataloguePage {
  readonly id: number;
  readonly layout: string;
  readonly images: readonly string[];
  readonly texts: readonly string[];
  readonly offers: readonly CatalogueOffer[];
  readonly chosenOfferId: number;
  readonly promotions: readonly CataloguePromotion[];
}

export type PurchaseRefusal =
  'unavailable' | 'rejected' | 'credits' | 'points' | 'owned' | 'undelivered' | 'recipient' | 'blocked';

export interface Breed {
  readonly typeId: number;
  readonly breedNumber: number;
  readonly paletteNumber: number;
}

export interface PetNameRefusal {
  readonly reason: 'tooLong' | 'tooShort' | 'forbiddenCharacters' | 'forbiddenWords';
  readonly detail: string;
}

export type CatalogueChange =
  | { readonly kind: 'listed' }
  | { readonly kind: 'pageOpened' }
  | { readonly kind: 'offerFound' }
  | { readonly kind: 'pageWanted' }
  | { readonly kind: 'recipientChosen' }
  | { readonly kind: 'giftOrdered' }
  | { readonly kind: 'wrappingsListed' }
  | { readonly kind: 'breedsListed' }
  | { readonly kind: 'petNameChecked'; readonly refusal: PetNameRefusal | undefined }
  | { readonly kind: 'purchaseCompleted' }
  | { readonly kind: 'purchaseRefused'; readonly reason: PurchaseRefusal }
  | { readonly kind: 'voucherAnswered'; readonly isAccepted: boolean };

const QUANTITY_WITH_FREE_ITEM = 6;
const MOST_BREED_LISTS = 50;

export const MOST_PER_PURCHASE = 100;

export const countFreeItems = (quantity: number): number => Math.floor(quantity / QUANTITY_WITH_FREE_ITEM);

export const priceOffer = ({ credits, points, pointsType }: Price, quantity: number): Price => {
  const paidQuantity = quantity - countFreeItems(quantity);
  return { credits: credits * paidQuantity, points: points * paidQuantity, pointsType };
};

export class Catalogue extends Subscribable<[CatalogueChange]> {
  #nodes: readonly CatalogueNode[] | undefined;
  #page: CataloguePage | undefined;
  #foundOffer: CatalogueOffer | undefined;
  #wantedPageLink = '';
  #recipientName = '';
  #giftOrder: GiftOrder | undefined;
  #wrappingOptions: WrappingOptions | undefined;
  readonly #breedsByProduct = new Map<string, readonly Breed[]>();

  get nodes(): readonly CatalogueNode[] | undefined {
    return this.#nodes;
  }

  get page(): CataloguePage | undefined {
    return this.#page;
  }

  get foundOffer(): CatalogueOffer | undefined {
    return this.#foundOffer;
  }

  get recipientName(): string {
    return this.#recipientName;
  }

  get giftOrder(): GiftOrder | undefined {
    return this.#giftOrder;
  }

  get wrappingOptions(): WrappingOptions | undefined {
    return this.#wrappingOptions;
  }

  readonly chooseRecipient = (recipientName: string): void => {
    this.#recipientName = recipientName;
    this.announce({ kind: 'recipientChosen' });
  };

  readonly orderGift = (giftOrder: GiftOrder | undefined): void => {
    this.#giftOrder = giftOrder;
    this.announce({ kind: 'giftOrdered' });
  };

  findBreeds(productCode: string): readonly Breed[] | undefined {
    return this.#breedsByProduct.get(productCode);
  }

  receiveNodes(nodes: readonly CatalogueNode[]): void {
    this.#nodes = nodes;
    this.announce({ kind: 'listed' });
  }

  openPage(page: CataloguePage): void {
    this.#page = page;
    this.announce({ kind: 'pageOpened' });
  }

  showOffer(offer: CatalogueOffer): void {
    this.#foundOffer = offer;
    this.announce({ kind: 'offerFound' });
  }

  wantPage(pageLink: string): void {
    this.#wantedPageLink = pageLink;
    this.announce({ kind: 'pageWanted' });
  }

  takeWantedPageLink(): string {
    const pageLink = this.#wantedPageLink;
    this.#wantedPageLink = '';
    return pageLink;
  }

  listBreeds(productCode: string, breeds: readonly Breed[]): void {
    this.#breedsByProduct.set(productCode, breeds);
    forgetOldest(this.#breedsByProduct, MOST_BREED_LISTS);
    this.announce({ kind: 'breedsListed' });
  }

  answerPetName(refusal: PetNameRefusal | undefined): void {
    this.announce({ kind: 'petNameChecked', refusal });
  }

  listWrappings(wrappingOptions: WrappingOptions): void {
    this.#wrappingOptions = wrappingOptions;
    this.announce({ kind: 'wrappingsListed' });
  }

  completePurchase(): void {
    this.announce({ kind: 'purchaseCompleted' });
  }

  refusePurchase(reason: PurchaseRefusal): void {
    this.announce({ kind: 'purchaseRefused', reason });
  }

  answerVoucher(isAccepted: boolean): void {
    this.announce({ kind: 'voucherAnswered', isAccepted });
  }
}
