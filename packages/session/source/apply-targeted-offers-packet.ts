import type { TargetedOffers } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { MINIMIZED_OFFER } from './targeted-offer-states.ts';

const findEnd = (secondsLeft: number): Date | undefined =>
  secondsLeft > 0 ? new Date(addSeconds(Date.now(), secondsLeft)) : undefined;

const TARGETED_OFFERS_PACKET_APPLIERS: PacketAppliers<TargetedOffers> = {
  targetedOfferShown: (targetedOffers, packet) =>
    targetedOffers.receive({
      id: packet.id,
      title: packet.title,
      text: packet.text,
      imagePath: packet.imagePath,
      credits: packet.credits,
      points: packet.points,
      pointsType: packet.pointsType,
      mostPerPurchase: packet.limit,
      endsAt: findEnd(packet.secondsLeft),
      isMinimized: packet.trackingState === MINIMIZED_OFFER,
    }),
  targetedOfferMissing: (targetedOffers) => targetedOffers.receive(undefined),
};

export const applyTargetedOffersPacket = <Kind extends keyof PacketByKind>(
  targetedOffers: TargetedOffers,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => TARGETED_OFFERS_PACKET_APPLIERS[kind]?.(targetedOffers, packet, performance.now());
