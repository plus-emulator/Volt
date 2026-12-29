import type { Catalogue, PetNameRefusal, PurchaseRefusal, Warehouse } from '@volt/world';
import { WAREHOUSE_MODE } from './catalogue-modes.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readCatalogueOffer } from './read-catalogue-offer.ts';

interface CatalogueWorld {
  readonly catalogue: Catalogue;
  readonly warehouse: Warehouse;
}

const REFUSALS_BY_NUMBER: Readonly<Record<number, PurchaseRefusal>> = {
  0: 'unavailable',
  1: 'rejected',
  2: 'credits',
  3: 'points',
  4: 'owned',
  5: 'undelivered',
  13: 'blocked',
};

const PET_NAME_REFUSALS: Readonly<Record<number, PetNameRefusal['reason']>> = {
  1: 'tooLong',
  2: 'tooShort',
  3: 'forbiddenCharacters',
  4: 'forbiddenWords',
};

const chooseCatalogue = ({ catalogue, warehouse }: CatalogueWorld, mode: string): Catalogue =>
  mode === WAREHOUSE_MODE ? warehouse.stock : catalogue;

const CATALOGUE_PACKET_APPLIERS: PacketAppliers<CatalogueWorld> = {
  catalogueListed: (world, { mode, root }) => chooseCatalogue(world, mode).receiveNodes(root.children),
  cataloguePageOpened: (world, { chosenOfferId, images, layout, mode, offers, pageId, promotions, texts }) =>
    chooseCatalogue(world, mode).openPage({
      id: pageId,
      layout,
      images,
      texts,
      promotions,
      offers: offers.map(readCatalogueOffer),
      chosenOfferId,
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
  wrappingsListed: ({ catalogue }, options) => catalogue.listWrappings(options),
  voucherAccepted: ({ catalogue }) => catalogue.answerVoucher(true),
  voucherRefused: ({ catalogue }) => catalogue.answerVoucher(false),
};

export const applyCataloguePacket = <Kind extends keyof PacketByKind>(
  world: CatalogueWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CATALOGUE_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
