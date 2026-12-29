import { type CatalogueOffer, priceOffer, type PurchaseRefusal } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { findPointsName } from '../currency.ts';

type PurchaseStage = 'choosing' | 'confirming' | 'buying';

interface PurchaseTarget {
  readonly pageId: number;
  readonly offer: CatalogueOffer;
}

interface PurchaseDetails {
  readonly quantity: number;
  readonly request: string;
}

export interface OngoingPurchase {
  readonly stage: Accessor<PurchaseStage>;
  readonly notice: Accessor<string>;
  readonly start: (quantity: number) => void;
  readonly cancel: () => void;
  readonly confirm: (details: PurchaseDetails) => void;
}

const ANSWER_TIMEOUT_MILLISECONDS = 10_000;
const GIFT_MESSAGE = 'Bought. Your gift is on its way.';
const SUCCESS_MESSAGE = 'Bought. You find it in your inventory.';
const REFUSAL_MESSAGES: Readonly<Record<PurchaseRefusal | 'unanswered', string>> = {
  unavailable: 'This offer is not available right now.',
  rejected: 'The hotel refused this purchase.',
  credits: 'You do not have enough credits.',
  points: 'You do not have enough points.',
  owned: 'You already own this.',
  undelivered: 'The hotel could not deliver this.',
  recipient: 'A gift only reaches a player who is online.',
  unanswered: 'The hotel did not sell this to you.',
};

export const createPurchase = (controls: CatalogueControls, { offer, pageId }: PurchaseTarget): OngoingPurchase => {
  const [stage, setStage] = createSignal<PurchaseStage>('choosing');
  const [notice, setNotice] = createSignal('');
  let answerTimer: ReturnType<typeof setTimeout> | undefined;

  const finish = (message: string): void => {
    clearTimeout(answerTimer);
    answerTimer = undefined;
    setStage('choosing');
    setNotice(message);
  };
  const succeed = (): void => {
    const isGift = controls.catalogue.recipientName !== '';
    finish(isGift ? GIFT_MESSAGE : SUCCESS_MESSAGE);
    if (isGift) controls.catalogue.chooseRecipient('');
  };
  const start = (quantity: number): void => {
    const shortage = controls.purse.findShortage(priceOffer(offer, quantity));
    if (shortage === 'points') setNotice(`You do not have enough ${findPointsName(offer.pointsType)}.`);
    else setNotice(shortage ? REFUSAL_MESSAGES[shortage] : '');
    if (!shortage) setStage('confirming');
  };
  const confirm = ({ quantity, request }: PurchaseDetails): void => {
    setStage('buying');
    answerTimer = setTimeout(() => finish(REFUSAL_MESSAGES.unanswered), ANSWER_TIMEOUT_MILLISECONDS);
    controls.buy({ pageId, offerId: offer.id, request, quantity });
  };

  onCleanup(() => clearTimeout(answerTimer));
  onCleanup(
    controls.catalogue.subscribe((change) => {
      if (answerTimer === undefined) return;
      if (change.kind === 'purchaseCompleted') succeed();
      else if (change.kind === 'purchaseRefused') finish(REFUSAL_MESSAGES[change.reason]);
    }),
  );
  return { stage, notice, start, cancel: () => finish(''), confirm };
};
