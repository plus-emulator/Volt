import type { PacketReader } from './packet-reader.ts';

const PAGE_TARGET = 0;
const OFFER_TARGET = 1;

export interface CataloguePromotion {
  readonly position: number;
  readonly title: string;
  readonly imagePath: string;
  readonly pageLink: string;
  readonly offerId: number | undefined;
  readonly productCode: string;
  readonly secondsLeft: number;
}

export const readCataloguePromotion = (reader: PacketReader): CataloguePromotion => {
  const position = reader.readInteger();
  const title = reader.readString();
  const imagePath = reader.readString();
  const target = reader.readInteger();
  const offerId = target === OFFER_TARGET ? reader.readInteger() : undefined;
  const targetName = target === OFFER_TARGET ? '' : reader.readString();
  return {
    position,
    title,
    imagePath,
    offerId,
    pageLink: target === PAGE_TARGET ? targetName : '',
    productCode: target === PAGE_TARGET ? '' : targetName,
    secondsLeft: reader.readInteger(),
  };
};
