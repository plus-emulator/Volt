import type { TradeSide as TradeSideEntry } from '@volt/protocol';
import type { TradeSide } from '@volt/world';
import { readTradedFurniture } from './read-traded-furniture.ts';

export const openTradeSide = (accountId: number): TradeSide => ({
  accountId,
  furniture: [],
  credits: 0,
  hasAccepted: false,
});

export const readTradeSide = ({ accountId, credits, furniture }: TradeSideEntry): TradeSide => ({
  ...openTradeSide(accountId),
  credits,
  furniture: furniture.map(readTradedFurniture),
});
