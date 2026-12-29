import type { CatalogueOffer as OfferEntry, CatalogueProduct as ProductEntry } from '@volt/protocol';
import type {
  Catalogue,
  CatalogueOffer,
  CatalogueProduct,
  PetNameRefusal,
  PurchaseRefusal,
  Warehouse,
} from '@volt/world';
import { WAREHOUSE_MODE } from './catalogue-modes.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

interface CatalogueWorld {
  readonly catalogue: Catalogue;
  readonly warehouse: Warehouse;
}

const PRODUCT_KINDS: ReadonlyMap<string, CatalogueProduct['kind']> = new Map([
  ['s', 'floor'],
  ['i', 'wall'],
  ['e', 'effect'],
  ['b', 'badge'],
  ['r', 'bot'],
  ['p', 'pet'],
  ['habbicon', 'habbicon'],
]);

const REFUSALS_BY_NUMBER: readonly PurchaseRefusal[] = [
  'unavailable',
  'rejected',
  'credits',
  'points',
  'owned',
  'undelivered',
];

const PET_NAME_REFUSALS: Readonly<Record<number, PetNameRefusal['reason']>> = {
  1: 'tooLong',
  2: 'tooShort',
  3: 'forbiddenCharacters',
  4: 'forbiddenWords',
};

const readProducts = (entries: readonly ProductEntry[]): readonly CatalogueProduct[] =>
  entries.flatMap((entry) => {
    const kind = PRODUCT_KINDS.get(entry.kind);
    return kind ? [{ ...entry, kind }] : [];
  });

const readOffer = (entry: OfferEntry): CatalogueOffer => ({
  id: entry.id,
  productCode: entry.productCode,
  credits: entry.credits,
  points: entry.points,
  pointsType: entry.pointsType,
  products: readProducts(entry.products),
  clubLevel: entry.clubLevel,
  canGift: entry.canGift,
  canChooseQuantity: entry.canChooseQuantity,
  imagePath: entry.imagePath,
});

const chooseCatalogue = ({ catalogue, warehouse }: CatalogueWorld, mode: string): Catalogue =>
  mode === WAREHOUSE_MODE ? warehouse.stock : catalogue;

const CATALOGUE_PACKET_APPLIERS: PacketAppliers<CatalogueWorld> = {
  catalogueListed: (world, { mode, root }) => chooseCatalogue(world, mode).receiveNodes(root.children),
  cataloguePageOpened: (world, { images, layout, mode, offers, pageId, promotions, texts }) =>
    chooseCatalogue(world, mode).openPage({
      id: pageId,
      layout,
      images,
      texts,
      promotions,
      offers: offers.map(readOffer),
    }),
  breedsListed: ({ catalogue }, { breeds, productCode }) =>
    catalogue.listBreeds(
      productCode,
      breeds.filter(({ isSellable }) => isSellable),
    ),
  petNameChecked: ({ catalogue }, { detail, reason }) => {
    const refusal = PET_NAME_REFUSALS[reason];
    catalogue.answerPetName(refusal && { reason: refusal, detail });
  },
  purchaseCompleted: ({ catalogue }) => catalogue.completePurchase(),
  purchaseRefused: ({ catalogue }, { reason }) => catalogue.refusePurchase(REFUSALS_BY_NUMBER[reason] ?? 'rejected'),
  recipientUnknown: ({ catalogue }) => catalogue.refusePurchase('recipient'),
  giftUnaffordable: ({ catalogue }, { isMissingCredits }) =>
    catalogue.refusePurchase(isMissingCredits ? 'credits' : 'points'),
  voucherAccepted: ({ catalogue }) => catalogue.answerVoucher(true),
  voucherRefused: ({ catalogue }) => catalogue.answerVoucher(false),
};

export const applyCataloguePacket = <Kind extends keyof PacketByKind>(
  world: CatalogueWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CATALOGUE_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
