import type { Recycler, RecyclerPrize, RecyclerStatus } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const ACCEPTED = 1;
const STATUSES: Readonly<Record<number, RecyclerStatus>> = { 1: 'open', 2: 'closed', 3: 'resting' };
const PRIZE_KINDS: Readonly<Record<string, RecyclerPrize['kind']>> = { s: 'floor', i: 'wall', chat_style: 'chatStyle' };

export const applyRecyclerPacket = createPanelApplier<Recycler>({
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
});
