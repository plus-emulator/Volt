import type { HotelNews } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const NO_LINK = 2;

const HOTEL_NEWS_PACKET_APPLIERS: PacketAppliers<HotelNews> = {
  hotelPromotionsListed: (hotelNews, { promotions }) =>
    hotelNews.listPromotions(
      promotions.map(({ link, linkType, ...promotion }) => ({
        ...promotion,
        link: linkType === NO_LINK ? '' : link.trim(),
      })),
    ),
  bonusRareShown: (hotelNews, { className, credits, creditsLeft }) =>
    hotelNews.showBonusRare(credits > 0 ? { className, credits, creditsLeft } : undefined),
};

export const applyHotelNewsPacket = <Kind extends keyof PacketByKind>(
  hotelNews: HotelNews,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => HOTEL_NEWS_PACKET_APPLIERS[kind]?.(hotelNews, packet, performance.now());
