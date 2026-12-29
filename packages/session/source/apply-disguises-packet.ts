import type { FadedHolder, HighlightedHolder } from '@volt/protocol';
import type { Disguises, Easing, FadeOrder, HighlightOrder, HighlightStyle, HolderReference } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

type HolderKind = Extract<HolderReference['kind'], 'floor' | 'avatar'>;

const EASINGS: readonly Easing[] = ['instant', 'even', 'slowStart', 'slowEnd', 'slowEnds'];
const STYLES: readonly HighlightStyle[] = ['outline', 'softGlow', 'darken', 'tint', 'brighten', 'neon'];

const listHolders = (kind: HolderKind, ids: readonly number[]): readonly HolderReference[] =>
  ids.map((id) => ({ kind, id }));

const readFadeOrder = ({ easing, isClickThrough, transparency }: Omit<FadedHolder, 'id'>): FadeOrder => ({
  transparency,
  isClickThrough,
  easing: EASINGS[easing] ?? 'instant',
});

const readHighlightOrder = (order: Omit<HighlightedHolder, 'id'>): HighlightOrder => ({
  style: STYLES[order.style] ?? 'outline',
  color: order.color,
  strength: order.strength,
  isPulsing: order.animation === 1,
  easing: EASINGS[order.easing] ?? 'instant',
});

const disguiseAll =
  (kind: HolderKind) =>
  (
    disguises: Disguises,
    { faded, highlighted }: PacketByKind['furnitureDisguisesListed' | 'avatarDisguisesListed'],
    now: number,
  ): void => {
    for (const holder of faded) {
      disguises.fade(listHolders(kind, [holder.id]), { ...readFadeOrder(holder), easing: 'instant' }, now);
    }
    for (const holder of highlighted) {
      disguises.highlight(listHolders(kind, [holder.id]), { ...readHighlightOrder(holder), easing: 'instant' }, now);
    }
  };

const DISGUISE_PACKET_APPLIERS: PacketAppliers<Disguises> = {
  furnitureFaded: (disguises, packet, now) =>
    disguises.fade(listHolders('floor', packet.ids), readFadeOrder(packet), now),
  avatarsFaded: (disguises, packet, now) =>
    disguises.fade(listHolders('avatar', packet.ids), readFadeOrder(packet), now),
  furnitureHighlighted: (disguises, packet, now) =>
    disguises.highlight(listHolders('floor', packet.ids), readHighlightOrder(packet), now),
  avatarsHighlighted: (disguises, packet, now) =>
    disguises.highlight(listHolders('avatar', packet.ids), readHighlightOrder(packet), now),
  furnitureDisguisesListed: disguiseAll('floor'),
  avatarDisguisesListed: disguiseAll('avatar'),
};

export const applyDisguisesPacket = <Kind extends keyof PacketByKind>(
  disguises: Disguises,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => DISGUISE_PACKET_APPLIERS[kind]?.(disguises, packet, performance.now());
