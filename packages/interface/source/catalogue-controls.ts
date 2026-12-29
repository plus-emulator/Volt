import type {
  Catalogue,
  CatalogueOffer,
  CatalogueProduct,
  GroupLook,
  Purse,
  Warehouse,
  WarehouseFurniture,
} from '@volt/world';
import type { Accessor } from 'solid-js';
import type { BadgeControls } from './badge-controls.ts';
import type { PetNames } from './companion-controls.ts';
import type { GroupControls } from './group-controls.ts';
import type { RoomView } from './room-view.ts';

export interface OfferDescription {
  readonly title: string;
  readonly text: string;
  readonly iconUrl: string;
}

export type OfferDescriber = (offer: CatalogueOffer) => OfferDescription;

export interface ProductPreview {
  readonly show: (product: CatalogueProduct, groupLook: GroupLook | undefined) => void;
  readonly turn: () => void;
  readonly close: () => void;
}

interface Purchase {
  readonly pageId: number;
  readonly offerId: number;
  readonly request: string;
  readonly quantity: number;
}

export interface WarehouseControls {
  readonly warehouse: Warehouse;
  readonly heldFurniture: Accessor<WarehouseFurniture | undefined>;
  readonly isChoosing: Accessor<boolean>;
  readonly hold: (furniture: WarehouseFurniture) => () => void;
  readonly choose: (onChoose: (furniture: WarehouseFurniture) => void) => () => void;
  readonly stopChoosing: () => void;
  readonly take: (offer: CatalogueOffer) => void;
}

export interface CatalogueControls {
  readonly title: string;
  readonly warehouse?: WarehouseControls;
  readonly catalogue: Catalogue;
  readonly groups: GroupControls;
  readonly purse: Purse;
  readonly badges: BadgeControls;
  readonly loadRecolorPalette: (typeId: number) => Promise<readonly string[]>;
  readonly requestCatalogue: () => void;
  readonly openPage: (pageId: number) => void;
  readonly buy: (purchase: Purchase) => void;
  readonly requestBreeds: (productCode: string) => void;
  readonly checkPetName: (name: string) => void;
  readonly loadPetNames: () => Promise<PetNames>;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly redeemVoucher: (code: string) => void;
  readonly loadOfferDescriber: () => Promise<OfferDescriber>;
  readonly openPreview: (container: Element) => ProductPreview;
  readonly locateImage: (path: string) => string;
}

export interface WarehouseCatalogueControls extends CatalogueControls {
  readonly warehouse: WarehouseControls;
}
