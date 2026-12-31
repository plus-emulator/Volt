import {
  findFreeWrapping,
  type GiftOrder,
  type Price,
  priceWrapping,
  type Wrapping,
  type WrappingOptions,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import type { Confirmation } from '../create-confirmation.ts';
import { createShortage, type Shortage } from '../catalogue-panel/create-shortage.ts';

interface GiftSources {
  readonly order: GiftOrder;
  readonly options: WrappingOptions;
  readonly controls: CatalogueControls;
}

export interface Gift extends Shortage {
  readonly confirmation: Confirmation;
  readonly price: Accessor<Price>;
  readonly recipientName: Accessor<string>;
  readonly setRecipientName: (name: string) => void;
  readonly message: Accessor<string>;
  readonly setMessage: (message: string) => void;
  readonly isSenderShown: Accessor<boolean>;
  readonly showSender: (isShown: boolean) => void;
  readonly wrapping: Accessor<Wrapping>;
  readonly setWrapping: (wrapping: Wrapping) => void;
  readonly ask: () => void;
  readonly give: () => void;
}

const findFirstWrapping = (options: WrappingOptions): Wrapping => {
  const [boxTypeId] = options.paidBoxTypeIds;
  const [boxNumber] = options.boxNumbers;
  return boxTypeId === undefined || boxNumber === undefined
    ? findFreeWrapping(options)
    : { boxTypeId, boxNumber, ribbonNumber: options.ribbonNumbers[0] ?? 0 };
};

export const createGift = ({ controls, options, order }: GiftSources): Gift => {
  const { catalogue, purse } = controls;
  const { canPay, dismissShortage, shortCurrency } = createShortage(purse);
  const [recipientName, setRecipientName] = createSignal(catalogue.recipientName);
  const [message, setMessage] = createSignal('');
  const [isSenderShown, showSender] = createSignal(true);
  const [wrapping, setWrapping] = createSignal(findFirstWrapping(options));
  const price = (): Price => {
    const { credits, points, pointsType } = order.offer;
    return { credits: credits + priceWrapping(options, wrapping()), points, pointsType };
  };

  const confirmation = createPurchaseConfirmation(catalogue, {
    onBought: () => {
      catalogue.chooseRecipient('');
      catalogue.orderGift(undefined);
    },
  });
  return {
    confirmation,
    price,
    recipientName,
    setRecipientName,
    message,
    setMessage,
    isSenderShown,
    showSender,
    wrapping,
    setWrapping,
    shortCurrency,
    dismissShortage,
    ask: () => {
      if (canPay(price())) confirmation.ask();
    },
    give: () =>
      confirmation.send(() =>
        controls.give({
          ...order,
          recipientName: recipientName().trim(),
          message: message(),
          wrapping: wrapping(),
          isSenderShown: isSenderShown(),
        }),
      ),
  };
};
