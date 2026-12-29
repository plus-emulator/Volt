import type { ClubOffer as OfferEntry } from '@volt/protocol';
import type { Club, ClubOffer } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readCatalogueOffer } from './read-catalogue-offer.ts';

const readClubOffer = (entry: OfferEntry): ClubOffer => ({
  id: entry.id,
  productCode: entry.name,
  credits: entry.credits,
  points: entry.points,
  pointsType: entry.pointsType,
  products: [],
  clubLevel: 0,
  canGift: entry.canGift,
  canChooseQuantity: false,
  imagePath: '',
  months: entry.months,
  extraDays: entry.extraDays,
  endsOn: new Date(entry.endYear, entry.endMonth - 1, entry.endDay),
});

const CLUB_PACKET_APPLIERS: PacketAppliers<Club> = {
  clubDescribed: (club, { elapsedDays, minutesLeft }) => club.describe({ minutesLeft, elapsedDays }),
  clubOffersListed: (club, { offers }) => club.listOffers(offers.map(readClubOffer)),
  clubGiftsListed: (club, { availableCount, daysUntilNext, offers, rules }) => {
    const rulesByOffer = new Map(rules.map((rule) => [rule.offerId, rule]));
    club.listGifts({
      availableCount,
      daysUntilNext,
      gifts: offers.map((offer) => {
        const { isUnlocked = false, neededDays = 0 } = rulesByOffer.get(offer.id) ?? {};
        return { offer: readCatalogueOffer(offer), isUnlocked, neededDays };
      }),
    });
  },
  clubGiftTaken: (club) => club.takeGift(),
  paydayDescribed: (club, payday) => club.describePayday(payday),
};

export const applyClubPacket = <Kind extends keyof PacketByKind>(
  club: Club,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CLUB_PACKET_APPLIERS[kind]?.(club, packet, performance.now());
