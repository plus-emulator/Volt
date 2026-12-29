import type { Closet } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const CLOSET_PACKET_APPLIERS: PacketAppliers<Closet> = {
  soldGarmentsListed: (closet, { garmentIds }) => closet.replaceOwnedGarments(garmentIds),
  savedFiguresListed: (closet, { savedFigures }) =>
    closet.replaceSavedFigures(savedFigures.map(({ figure, gender, slot }) => [slot, { figure, gender }])),
};

export const applyClosetPacket = <Kind extends keyof PacketByKind>(
  closet: Closet,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CLOSET_PACKET_APPLIERS[kind]?.(closet, packet, performance.now());
