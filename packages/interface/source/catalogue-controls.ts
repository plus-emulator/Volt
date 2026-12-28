import type { Catalogue, CatalogueOffer, CatalogueProduct, Purse } from '@volt/world';

export interface OfferDescription {
  readonly title: string;
  readonly text: string;
  readonly iconUrl: string;
}

export type OfferDescriber = (offer: CatalogueOffer) => OfferDescription;

export interface ProductPreview {
  readonly show: (product: CatalogueProduct) => void;
  readonly turn: () => void;
  readonly close: () => void;
}

interface Purchase {
  readonly pageId: number;
  readonly offerId: number;
  readonly request: string;
  readonly quantity: number;
}

export interface CatalogueControls {
  readonly catalogue: Catalogue;
  readonly purse: Purse;
  readonly requestCatalogue: () => void;
  readonly openPage: (pageId: number) => void;
  readonly buy: (purchase: Purchase) => void;
  readonly redeemVoucher: (code: string) => void;
  readonly loadOfferDescriber: () => Promise<OfferDescriber>;
  readonly openPreview: (container: Element) => ProductPreview;
  readonly locateImage: (path: string) => string;
}
