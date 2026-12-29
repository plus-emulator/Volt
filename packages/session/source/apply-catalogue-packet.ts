import type { CatalogueOffer as OfferEntry, CatalogueProduct as ProductEntry } from '@volt/protocol';
import type { Catalogue, CatalogueOffer, CatalogueProduct, PetNameRefusal, PurchaseRefusal } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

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
  canChooseQuantity: entry.canChooseQuantity,
  imagePath: entry.imagePath,
});

const CATALOGUE_PACKET_APPLIERS: PacketAppliers<Catalogue> = {
  catalogueListed: (catalogue, { root }) => catalogue.receiveNodes(root.children),
  cataloguePageOpened: (catalogue, { images, layout, offers, pageId, promotions, texts }) =>
    catalogue.openPage({ id: pageId, layout, images, texts, promotions, offers: offers.map(readOffer) }),
  breedsListed: (catalogue, { breeds, productCode }) =>
    catalogue.listBreeds(
      productCode,
      breeds.filter(({ isSellable }) => isSellable),
    ),
  petNameChecked: (catalogue, { detail, reason }) => {
    const refusal = PET_NAME_REFUSALS[reason];
    catalogue.answerPetName(refusal && { reason: refusal, detail });
  },
  purchaseCompleted: (catalogue) => catalogue.completePurchase(),
  purchaseRefused: (catalogue, { reason }) => catalogue.refusePurchase(REFUSALS_BY_NUMBER[reason] ?? 'rejected'),
  voucherAccepted: (catalogue) => catalogue.answerVoucher(true),
  voucherRefused: (catalogue) => catalogue.answerVoucher(false),
};

export const applyCataloguePacket = <Kind extends keyof PacketByKind>(
  catalogue: Catalogue,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CATALOGUE_PACKET_APPLIERS[kind]?.(catalogue, packet, performance.now());
