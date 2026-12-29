import type { Price, Purse } from '@volt/world';
import { findPointsName } from './currency.ts';

export const describeShortage = (purse: Purse, price: Price): string => {
  const shortage = purse.findShortage(price);
  if (!shortage) return '';
  return `You do not have enough ${shortage === 'credits' ? 'credits' : findPointsName(price.pointsType)}.`;
};
