import type { WiredTransaction } from '@volt/world';
import { describeMoment } from '../describe-moment.ts';

const ORIGIN_TITLES: Readonly<Record<number, string>> = {
  0: 'By hand',
  1: 'By Wired',
  2: 'Payment',
  3: 'Reward',
  4: 'Trade',
  5: 'Did not fit, went to the owner',
};

const describeAmount = (furniture: number, credits: number): string =>
  [
    ...(furniture > 0 ? [`${furniture.toLocaleString()} furniture`] : []),
    ...(credits > 0 ? [`${credits.toLocaleString()} credits`] : []),
  ].join(' and ');

export const describeOrigin = ({ happenedAt, origin }: WiredTransaction): string =>
  `${describeMoment(happenedAt)} · ${ORIGIN_TITLES[origin] ?? 'Unknown'}`;

export const describeExchange = (transaction: WiredTransaction): string => {
  const { playerName, storedCredits, storedFurniture, takenCredits, takenFurniture } = transaction;
  const stored = describeAmount(storedFurniture, storedCredits);
  const taken = describeAmount(takenFurniture, takenCredits);
  const parts = [...(stored ? [`gave ${stored}`] : []), ...(taken ? [`got ${taken}`] : [])];
  return `${playerName} ${parts.join(', ')}`;
};
