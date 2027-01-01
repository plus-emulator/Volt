import type { Marketplace, MarketPurchaseRefusal, OwnMarketOffer, SellingRefusal } from '@volt/world';
import { readMarketKind } from './market-numbers.ts';
import { createPanelApplier } from './packet-appliers.ts';

const PURCHASE_REFUSALS: Readonly<Record<number, MarketPurchaseRefusal>> = { 2: 'gone', 3: 'replaced', 4: 'credits' };
const SELLING_REFUSALS: Readonly<Record<number, SellingRefusal>> = { 6: 'locked' };
const OFFER_STATUSES: Readonly<Record<number, OwnMarketOffer['status']>> = { 1: 'open', 2: 'sold', 3: 'expired' };
const ACCEPTED = 1;
const LATEST_TIME = 8_640_000_000_000_000;

const readEndTime = (endedAt: number): number => (endedAt > 0 && endedAt <= LATEST_TIME ? endedAt : 0);

export const applyMarketplacePacket = createPanelApplier<Marketplace>({
  marketplaceDescribed: (marketplace, rules) => marketplace.describe(rules),
  marketOffersFound: (marketplace, { offerCount, offers }) => marketplace.findOffers(offers, offerCount),
  ownMarketOffersListed: (marketplace, { offers }) =>
    marketplace.listOwn(
      offers.map((offer) => ({
        ...offer,
        status: OFFER_STATUSES[offer.state] ?? 'expired',
        endedAt: readEndTime(offer.endedAt),
      })),
    ),
  marketHistoryDescribed: (marketplace, { furnitureKind, ...history }) =>
    marketplace.showHistory({ ...history, kind: readMarketKind(furnitureKind) }),
  sellingChecked: (marketplace, { answer }) =>
    marketplace.checkSelling(answer === ACCEPTED ? undefined : (SELLING_REFUSALS[answer] ?? 'forbidden')),
  purchaseCompleted: (marketplace, { offerId }) => {
    if (offerId === 0) marketplace.deliver();
  },
  marketPurchaseAnswered: (marketplace, { answer, offerId }) =>
    marketplace.settlePurchase(offerId, answer === ACCEPTED ? undefined : (PURCHASE_REFUSALS[answer] ?? 'refused')),
  marketOfferAnswered: (marketplace, { answer }) => marketplace.answerPlacement(answer === ACCEPTED),
  marketOfferCancelled: (marketplace, { isCancelled, offerId }) => marketplace.answerCancellation(offerId, isCancelled),
  marketOffersTakenBack: (marketplace, { isTakenBack, offerIds }) => marketplace.takeBack(offerIds, isTakenBack),
});
