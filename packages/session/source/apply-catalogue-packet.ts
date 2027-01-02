import type { Announcements, Catalogue, CatalogueOffer, PurchaseRefusal, Warehouse } from '@volt/world';
import { WAREHOUSE_MODE } from './catalogue-modes.ts';
import { keepImageName, keepImagePath } from './image-names.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readCatalogueOffer } from './read-catalogue-offer.ts';
import { readPetNameRefusal } from './read-pet-name-refusal.ts';

interface CatalogueWorld {
  readonly announcements: Announcements;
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
  6: 'alreadyEntered',
  12: 'drawing',
  13: 'blocked',
};

const RAFFLE_WON = 0;
const CLUB_NEEDED = 1;

const chooseCatalogue = ({ catalogue, warehouse }: CatalogueWorld, mode: string): Catalogue =>
  mode === WAREHOUSE_MODE ? warehouse.stock : catalogue;

const findChosenOfferId = (mode: string, chosenOfferId: number, offers: readonly CatalogueOffer[]): number => {
  const hasChosenOffer = offers.some(({ id }) => id === chosenOfferId);
  return mode === WAREHOUSE_MODE && !hasChosenOffer ? (offers[0]?.id ?? chosenOfferId) : chosenOfferId;
};

export const applyCataloguePacket = createPanelApplier<CatalogueWorld>({
  catalogueListed: (world, { mode, root }) => chooseCatalogue(world, mode).receiveNodes(root.children),
  cataloguePageOpened: (world, { chosenOfferId, images, layout, mode, offers, pageId, promotions, texts }) => {
    const pageOffers = offers.map(readCatalogueOffer);
    chooseCatalogue(world, mode).openPage({
      id: pageId,
      layout,
      images: images.map(keepImageName),
      texts,
      promotions: promotions.map((promotion) => ({ ...promotion, imagePath: keepImagePath(promotion.imagePath) })),
      offers: pageOffers,
      chosenOfferId: findChosenOfferId(mode, chosenOfferId, pageOffers),
    });
  },
  catalogueOfferFound: ({ catalogue, warehouse }, { offer }) => {
    const foundOffer = readCatalogueOffer(offer);
    catalogue.showOffer(foundOffer);
    warehouse.stock.showOffer(foundOffer);
  },
  breedsListed: ({ catalogue }, { breeds, productCode }) =>
    catalogue.listBreeds(
      productCode,
      breeds.filter(({ isSellable }) => isSellable),
    ),
  petNameChecked: ({ catalogue }, answer) => catalogue.answerPetName(readPetNameRefusal(answer)),
  purchaseCompleted: ({ catalogue }) => catalogue.completePurchase(),
  purchaseRefused: ({ catalogue }, { reason }) => catalogue.refusePurchase(REFUSALS_BY_NUMBER[reason] ?? 'rejected'),
  raffleEntered: ({ catalogue }) => catalogue.settlePurchase({ kind: 'raffleEntered' }),
  raffleDrawn: ({ announcements, catalogue }, { outcome }) => {
    const isWon = outcome === RAFFLE_WON;
    catalogue.settlePurchase({ kind: 'raffleDrawn', isWon });
    announcements.add({ kind: 'arrived', news: { kind: 'raffle', outcome: isWon ? 'won' : 'lost' } });
  },
  limitedEditionSoldOut: ({ announcements, catalogue }) => {
    catalogue.settlePurchase({ kind: 'purchaseWithdrawn' });
    announcements.add({ kind: 'limitedEditionSoldOut' });
  },
  purchaseForbidden: ({ announcements, catalogue }, { reason }) => {
    catalogue.settlePurchase({ kind: 'purchaseWithdrawn' });
    announcements.add({ kind: 'purchaseForbidden', isClubNeeded: reason === CLUB_NEEDED });
  },
  recipientUnknown: ({ catalogue }) => catalogue.refusePurchase('recipient'),
  giftUnaffordable: ({ catalogue }, { isMissingCredits }) =>
    catalogue.refusePurchase(isMissingCredits ? 'credits' : 'points'),
  wrappingsListed: ({ catalogue }, options) => catalogue.listWrappings(options),
  voucherAccepted: ({ catalogue }) => catalogue.answerVoucher(true),
  voucherRefused: ({ catalogue }) => catalogue.answerVoucher(false),
});
