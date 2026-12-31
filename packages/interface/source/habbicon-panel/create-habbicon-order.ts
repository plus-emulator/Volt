import type { Habbicon, HabbiconSet, Price } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { createPurchaseConfirmation, type OngoingPurchase } from '../catalogue-panel/create-purchase.ts';
import { findPointsName } from '../currency.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';

export interface HabbiconOrder {
  readonly set: HabbiconSet;
  readonly habbicon: Habbicon | undefined;
}

interface OngoingOrder extends Pick<OngoingPurchase, 'notice' | 'cancel' | 'shortCurrency' | 'dismissShortage'> {
  readonly price: Price;
  readonly isWaiting: Accessor<boolean>;
  readonly buy: () => void;
}

export const createHabbiconOrder = (
  { catalogue, commands, purse }: HabbiconControls,
  { habbicon, set }: HabbiconOrder,
  onBought: () => void,
): OngoingOrder => {
  const { price } = habbicon ?? set;
  const { cancel, notice, send, stage } = createPurchaseConfirmation(catalogue, { successNotice: '', onBought });
  const [shortCurrency, setShortCurrency] = createSignal('');
  const order = (): void => (habbicon ? commands.buy(habbicon.id) : commands.buySet(set.id));
  return {
    price,
    notice,
    cancel,
    shortCurrency,
    dismissShortage: () => setShortCurrency(''),
    isWaiting: () => stage() === 'waiting',
    buy: () => {
      const shortage = purse.findShortage(price);
      if (shortage) setShortCurrency(shortage === 'credits' ? 'credits' : findPointsName(price.pointsType));
      else send(order);
    },
  };
};
