import type { Recycler, RecyclerPrize, RecyclerStatus } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const ACCEPTED = 1;
const STATUSES: Readonly<Record<number, RecyclerStatus>> = { 1: 'open', 2: 'closed', 3: 'resting' };
const PRIZE_KINDS: Readonly<Record<string, RecyclerPrize['kind']>> = { s: 'floor', i: 'wall', chat_style: 'chatStyle' };

const RECYCLER_PACKET_APPLIERS: PacketAppliers<Recycler> = {
  recyclerDescribed: (recycler, { secondsToWait, status }) =>
    recycler.describe(STATUSES[status] ?? 'closed', secondsToWait),
  recyclerPrizesListed: (recycler, { levels }) =>
    recycler.listPrizes(
      levels.map(({ level, odds, products }) => ({
        level,
        odds,
        prizes: products.flatMap(({ kind, typeId }) => {
          const prizeKind = PRIZE_KINDS[kind];
          return prizeKind ? [{ kind: prizeKind, typeId }] : [];
        }),
      })),
    ),
  recyclingFinished: (recycler, { answer }) => recycler.finish(answer === ACCEPTED),
};

export const applyRecyclerPacket = <Kind extends keyof PacketByKind>(
  recycler: Recycler,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => RECYCLER_PACKET_APPLIERS[kind]?.(recycler, packet, performance.now());
