import type {
  Catalogue,
  CatalogueOffer,
  CatalogueProduct,
  GiftOrder,
  GroupLook,
  Warehouse,
  WarehouseFurniture,
  WrappedGift,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { ProductPreviewOpener } from './product-preview.ts';

export interface OfferDescription {
  readonly title: string;
  readonly text?: string | undefined;
  readonly iconUrl: string;
  readonly badgeUrl?: string | undefined;
}

export type OfferDescriber = (offer: CatalogueOffer) => OfferDescription;

interface OfferShape {
  readonly shape: string;
  readonly color: string;
  readonly colorNumber: number;
}

export type ShapeFinder = (offer: {
  readonly products: readonly Pick<CatalogueProduct, 'kind' | 'typeId'>[];
}) => OfferShape | undefined;

export interface OfferTitle {
  readonly offerId: number;
  readonly title: string;
  readonly searched: string;
  readonly className: string;
  readonly iconUrl: string;
}

interface Purchase {
  readonly pageId: number;
  readonly offerId: number;
  readonly request: string;
  readonly quantity: number;
}

export interface PageCommands {
  readonly request: () => void;
  readonly openPage: (pageId: number, chosenOfferId?: number) => void;
}

interface CatalogueCommands {
  readonly buy: (purchase: Purchase) => void;
  readonly requestWrappings: () => void;
  readonly give: (gift: WrappedGift) => void;
  readonly requestBreeds: (productCode: string) => void;
  readonly requestOffer: (offerId: number) => void;
  readonly checkPetName: (name: string) => void;
  readonly redeemVoucher: (code: string) => void;
}

export interface GiftControls {
  readonly order: Accessor<GiftOrder | undefined>;
  readonly setOrder: (order: GiftOrder | undefined) => void;
  readonly recipientName: Accessor<string>;
  readonly setRecipientName: (recipientName: string) => void;
}

type FurnitureReceiver = (furniture: WarehouseFurniture) => void;

interface WarehouseChoice {
  readonly isChoosing: Accessor<boolean>;
  readonly choose: (onChoose: FurnitureReceiver) => () => void;
  readonly stopChoosing: () => void;
}

export interface WarehouseControls extends WarehouseChoice {
  readonly warehouse: Warehouse;
  readonly heldFurniture: Accessor<WarehouseFurniture | undefined>;
  readonly hold: (furniture: WarehouseFurniture) => () => void;
  readonly take: (offer: CatalogueOffer, isPlacedOnce?: boolean) => void;
}

export interface OfferPlacement {
  readonly placedOfferId: Accessor<number | undefined>;
  readonly carry: (offer: CatalogueOffer, groupLook: GroupLook | undefined) => Promise<void>;
  readonly finish: (isBought: boolean) => void;
}

export interface CatalogueControls {
  readonly title: 'catalog.title' | 'builder.catalog.title';
  readonly warehouse?: WarehouseControls;
  readonly catalogue: Catalogue;
  readonly placement: OfferPlacement;
  readonly pages: PageCommands;
  readonly commands: CatalogueCommands;
  readonly gifts: GiftControls;
  readonly loadOfferDescriber: () => Promise<OfferDescriber>;
  readonly loadShapeFinder: () => Promise<ShapeFinder>;
  readonly loadOfferTitles: () => Promise<readonly OfferTitle[]>;
  readonly openPreview: ProductPreviewOpener;
}

export interface WarehouseCatalogueControls extends CatalogueControls {
  readonly warehouse: WarehouseControls;
}

export const createGiftOrder = (): GiftControls => {
  const [order, setOrder] = createSignal<GiftOrder>();
  const [recipientName, setRecipientName] = createSignal('');
  return { order, setOrder, recipientName, setRecipientName };
};

export const createWarehouseChoice = (): WarehouseChoice & {
  readonly answer: (furniture: WarehouseFurniture) => boolean;
} => {
  const [choice, setChoice] = createSignal<{ readonly onChoose: FurnitureReceiver }>();
  const stopChoosing = (): void => {
    setChoice(undefined);
  };
  return {
    isChoosing: () => choice() !== undefined,
    choose: (onChoose) => {
      const newChoice = { onChoose };
      setChoice(newChoice);
      return () => {
        setChoice((current) => (current === newChoice ? undefined : current));
      };
    },
    stopChoosing,
    answer: (furniture) => {
      const wanted = choice();
      stopChoosing();
      wanted?.onChoose(furniture);
      return wanted !== undefined;
    },
  };
};
