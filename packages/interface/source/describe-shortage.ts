import type { Price, Purse } from '@volt/world';
import { findPointsName } from './currency.ts';
import type { TextReader } from './window-texts.tsx';

export const describeShortage = (readText: TextReader, purse: Purse, price: Price): string => {
  const shortage = purse.findShortage(price);
  if (!shortage) return '';
  return shortage === 'credits'
    ? readText('catalog.alert.notenough.title')
    : readText('catalog.alert.notenough.activitypoints.description', {
        currencyname: findPointsName(price.pointsType),
      });
};
