import type { Price, Purse } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { findPointsName } from '../currency.ts';

export interface Shortage {
  readonly shortCurrency: Accessor<string>;
  readonly dismissShortage: () => void;
}

interface CheckedShortage extends Shortage {
  readonly canPay: (price: Price) => boolean;
  readonly showShortage: (currency: string) => void;
}

export const createShortage = (purse: Purse): CheckedShortage => {
  const [shortCurrency, setShortCurrency] = createSignal('');
  return {
    shortCurrency,
    dismissShortage: () => setShortCurrency(''),
    showShortage: setShortCurrency,
    canPay: (price) => {
      const shortage = purse.findShortage(price);
      if (shortage) setShortCurrency(shortage === 'credits' ? shortage : findPointsName(price.pointsType));
      return shortage === undefined;
    },
  };
};
