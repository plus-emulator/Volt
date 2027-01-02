import type { CatalogueOffer } from './catalogue.ts';

export interface Wrapping {
  readonly boxTypeId: number;
  readonly boxNumber: number;
  readonly ribbonNumber: number;
}

export interface WrappingOptions {
  readonly price: number;
  readonly paidBoxTypeIds: readonly number[];
  readonly freeBoxTypeIds: readonly number[];
  readonly boxNumbers: readonly number[];
  readonly ribbonNumbers: readonly number[];
}

export interface GiftOrder {
  readonly pageId: number;
  readonly offer: CatalogueOffer;
  readonly request: string;
}

export interface WrappedGift extends GiftOrder {
  readonly recipientName: string;
  readonly message: string;
  readonly wrapping: Wrapping;
  readonly isSenderShown: boolean;
}

export const LONGEST_GIFT_MESSAGE = 140;

export const RIBBONS_PER_BOX = 1000;

export const numberWrapping = ({ boxNumber, ribbonNumber }: Wrapping): number =>
  boxNumber * RIBBONS_PER_BOX + ribbonNumber;

export const findFreeWrapping = ({ freeBoxTypeIds }: WrappingOptions): Wrapping => ({
  boxTypeId: freeBoxTypeIds[0] ?? 0,
  boxNumber: 0,
  ribbonNumber: 0,
});

export const isPaidWrapping = ({ paidBoxTypeIds }: WrappingOptions, { boxTypeId }: Wrapping): boolean =>
  paidBoxTypeIds.includes(boxTypeId);

export const priceWrapping = (options: WrappingOptions, wrapping: Wrapping): number =>
  isPaidWrapping(options, wrapping) ? options.price : 0;
