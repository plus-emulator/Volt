import type { TargetedOffers } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { keepImagePath } from './image-names.ts';
import { createApplier } from './packet-appliers.ts';
import { MINIMIZED_OFFER } from './targeted-offer-states.ts';

const findEnd = (secondsLeft: number): Date | undefined =>
  secondsLeft > 0 ? new Date(addSeconds(Date.now(), secondsLeft)) : undefined;

export const applyTargetedOffersPacket = createApplier<TargetedOffers>({
  targetedOfferShown: (targetedOffers, packet) =>
    targetedOffers.receive({
      id: packet.id,
      title: packet.title,
      text: packet.text,
      imagePath: keepImagePath(packet.imagePath),
      iconPath: keepImagePath(packet.iconPath),
      credits: packet.credits,
      points: packet.points,
      pointsType: packet.pointsType,
      mostPerPurchase: packet.limit,
      endsAt: findEnd(packet.secondsLeft),
      isMinimized: packet.trackingState === MINIMIZED_OFFER,
    }),
  targetedOfferMissing: (targetedOffers) => targetedOffers.receive(undefined),
});
