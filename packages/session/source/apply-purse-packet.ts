import type { Purse } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyPursePacket = createApplier<Purse>({
  creditsCounted: (purse, { credits }) => purse.countCredits(credits),
  pointsCounted: (purse, { balances }) =>
    purse.countPoints(balances.map(({ amount, pointsType }) => [pointsType, amount])),
  mysteryKeysCounted: (purse, { boxColor, keyColor }) => purse.countMysteryKeys({ boxColor, keyColor }),
  pointsChanged: (purse, { amount, pointsType }) => purse.countPoints([[pointsType, amount]]),
});
