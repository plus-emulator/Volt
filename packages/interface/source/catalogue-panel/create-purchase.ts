import { type Catalogue, type CatalogueOffer, priceOffer, type PurchaseRefusal } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import { findPointsName } from '../currency.ts';

interface PurchaseTarget {
  readonly pageId: number;
  readonly offer: CatalogueOffer;
  readonly successNotice?: string | undefined;
}

interface PurchaseOutcome {
  readonly successNotice: string;
  readonly onBought?: () => void;
}

interface PurchaseDetails {
  readonly quantity: number;
  readonly request: string;
}

export interface OngoingPurchase extends Pick<Confirmation, 'stage' | 'notice' | 'cancel'> {
  readonly shortCurrency: Accessor<string>;
  readonly dismissShortage: () => void;
  readonly start: (quantity: number) => void;
  readonly confirm: (details: PurchaseDetails) => void;
}

export const SUCCESS_MESSAGE = 'Bought. You find it in your inventory.';
const SILENCE_MESSAGE = 'The hotel did not sell this to you.';
export const REFUSAL_MESSAGES: Readonly<Record<PurchaseRefusal, string>> = {
  unavailable: 'This offer is not available right now.',
  rejected: 'The hotel refused this purchase.',
  credits: 'You do not have enough credits.',
  points: 'You do not have enough points.',
  owned: 'You already own this.',
  undelivered: 'The hotel could not deliver this.',
  recipient: 'A gift only reaches a player who is online.',
  blocked: 'This player does not accept gifts from you.',
};

export const createPurchaseConfirmation = (
  catalogue: Catalogue,
  { onBought, successNotice }: PurchaseOutcome,
): Confirmation => {
  const confirmation = createConfirmation(SILENCE_MESSAGE);
  onCleanup(
    catalogue.subscribe((change) => {
      if (change.kind === 'purchaseRefused') confirmation.settle(REFUSAL_MESSAGES[change.reason]);
      if (change.kind !== 'purchaseCompleted' || confirmation.stage() !== 'waiting') return;
      confirmation.settle(successNotice);
      onBought?.();
    }),
  );
  return confirmation;
};

export const createPurchase = (
  controls: CatalogueControls,
  { offer, pageId, successNotice = SUCCESS_MESSAGE }: PurchaseTarget,
): OngoingPurchase => {
  const { catalogue, purse } = controls;
  const { ask, cancel, notice, send, stage } = createPurchaseConfirmation(catalogue, { successNotice });
  const [shortCurrency, setShortCurrency] = createSignal('');
  const start = (quantity: number): void => {
    const price = priceOffer(offer, quantity);
    const shortage = purse.findShortage(price);
    if (shortage) setShortCurrency(shortage === 'credits' ? 'credits' : findPointsName(price.pointsType));
    else ask();
  };
  return {
    stage,
    notice,
    cancel,
    shortCurrency,
    dismissShortage: () => setShortCurrency(''),
    start,
    confirm: ({ quantity, request }) => send(() => controls.buy({ pageId, offerId: offer.id, request, quantity })),
  };
};
