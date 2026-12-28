import type { Purse } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const PURSE_PACKET_APPLIERS: PacketAppliers<Purse> = {
  creditsCounted: (purse, { credits }) => purse.countCredits(credits),
  pointsCounted: (purse, { balances }) =>
    purse.countPoints(balances.map(({ amount, pointsType }) => [pointsType, amount])),
  pointsChanged: (purse, { amount, pointsType }) => purse.countPoints([[pointsType, amount]]),
};

export const applyPursePacket = <Kind extends keyof PacketByKind>(
  purse: Purse,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => PURSE_PACKET_APPLIERS[kind]?.(purse, packet, performance.now());
