import type { HotelNews } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { createPanelApplier } from './packet-appliers.ts';

const NO_LINK = 2;

export const applyHotelNewsPacket = createPanelApplier<HotelNews>({
  hotelPromotionsListed: (hotelNews, { promotions }) =>
    hotelNews.listPromotions(
      promotions.map(({ link, linkType, ...promotion }) => ({
        ...promotion,
        link: linkType === NO_LINK ? '' : link.trim(),
      })),
    ),
  badgeRequestAnswered: (hotelNews, { isFulfilled, requestCode }) =>
    hotelNews.answerBadgeRequest(requestCode, isFulfilled),
  limitedReleaseAnnounced: (hotelNews, { offerId, pageId, productCode, seconds }, now) =>
    hotelNews.announceRelease({
      endsAt: seconds > 0 ? addSeconds(now, seconds) : undefined,
      page: pageId < 0 ? undefined : { pageId, offerId },
      productCode,
    }),
  bonusRareShown: (hotelNews, { className, credits, creditsLeft }) =>
    hotelNews.showBonusRare(credits > 0 ? { className, credits, creditsLeft } : undefined),
});
