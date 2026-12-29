import type { Marketplace, MarketPurchaseRefusal, OwnMarketOffer, SellingRefusal } from '@volt/world';
import { readMarketKind } from './market-numbers.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const PURCHASE_REFUSALS: Readonly<Record<number, MarketPurchaseRefusal>> = { 2: 'gone', 3: 'replaced', 4: 'credits' };
const SELLING_REFUSALS: Readonly<Record<number, SellingRefusal>> = { 6: 'locked' };
const OFFER_STATUSES: Readonly<Record<number, OwnMarketOffer['status']>> = { 1: 'open', 2: 'sold', 3: 'expired' };
const ACCEPTED = 1;

const MARKETPLACE_PACKET_APPLIERS: PacketAppliers<Marketplace> = {
  marketplaceDescribed: (marketplace, rules) => marketplace.describe(rules),
  marketOffersFound: (marketplace, { offerCount, offers }) => marketplace.findOffers(offers, offerCount),
  ownMarketOffersListed: (marketplace, { offers, proceeds }) =>
    marketplace.listOwn(
      offers.map((offer) => ({ ...offer, status: OFFER_STATUSES[offer.state] ?? 'expired' })),
      proceeds,
    ),
  marketHistoryDescribed: (marketplace, { furnitureKind, ...history }) =>
    marketplace.showHistory({ ...history, kind: readMarketKind(furnitureKind) }),
  sellingChecked: (marketplace, { answer }) =>
    marketplace.checkSelling(answer === ACCEPTED ? undefined : (SELLING_REFUSALS[answer] ?? 'forbidden')),
  purchaseCompleted: (marketplace) => marketplace.deliver(),
  marketPurchaseAnswered: (marketplace, { answer }) => {
    const refusal = PURCHASE_REFUSALS[answer];
    if (refusal) marketplace.refusePurchase(refusal);
    else marketplace.settlePurchase();
  },
  marketOfferAnswered: (marketplace, { answer }) => marketplace.answerPlacement(answer === ACCEPTED),
  marketOfferCancelled: (marketplace, { isCancelled }) => marketplace.answerCancellation(isCancelled),
};

export const applyMarketplacePacket = <Kind extends keyof PacketByKind>(
  marketplace: Marketplace,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => MARKETPLACE_PACKET_APPLIERS[kind]?.(marketplace, packet, performance.now());
