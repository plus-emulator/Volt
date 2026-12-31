import type { Habbicon, HabbiconSet, Price } from '@volt/world';
import type { Accessor } from 'solid-js';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { createShortage, type Shortage } from '../catalogue-panel/create-shortage.ts';
import type { Confirmation } from '../create-confirmation.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';

export interface HabbiconOrder {
  readonly set: HabbiconSet;
  readonly habbicon: Habbicon | undefined;
}

interface OngoingOrder extends Pick<Confirmation, 'notice' | 'cancel'>, Shortage {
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
  const { cancel, notice, send, stage } = createPurchaseConfirmation(catalogue, { onBought });
  const { canPay, ...shortage } = createShortage(purse);
  const order = (): void => (habbicon ? commands.buy(habbicon.id) : commands.buySet(set.id));
  return {
    price,
    notice,
    cancel,
    ...shortage,
    isWaiting: () => stage() === 'waiting',
    buy: () => {
      if (canPay(price)) send(order);
    },
  };
};
