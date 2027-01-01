import type { HotelNews } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const NO_LINK = 2;

export const applyHotelNewsPacket = createApplier<HotelNews>({
  hotelPromotionsListed: (hotelNews, { promotions }) =>
    hotelNews.listPromotions(
      promotions.map(({ link, linkType, ...promotion }) => ({
        ...promotion,
        link: linkType === NO_LINK ? '' : link.trim(),
      })),
    ),
  badgeRequestAnswered: (hotelNews, { isFulfilled, requestCode }) =>
    hotelNews.answerBadgeRequest(requestCode, isFulfilled),
  bonusRareShown: (hotelNews, { className, credits, creditsLeft }) =>
    hotelNews.showBonusRare(credits > 0 ? { className, credits, creditsLeft } : undefined),
});
