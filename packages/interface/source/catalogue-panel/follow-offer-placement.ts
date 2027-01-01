import { createEffect, onCleanup } from 'solid-js';
import type { OfferPlacement } from '../catalogue-controls.ts';
import type { OngoingPurchase } from './create-purchase.ts';

export const followOfferPlacement = ({ finish, hasPlaced }: OfferPlacement, purchase: OngoingPurchase): void => {
  createEffect(hasPlaced, (isWaiting) => {
    if (isWaiting) purchase.start(1);
  });
  createEffect(purchase.shortCurrency, (currency) => {
    if (currency) finish(false);
  });
  createEffect(purchase.stage, (stage, previous) => {
    if (stage === 'choosing' && previous !== undefined) finish(previous === 'waiting' && purchase.notice() === '');
  });
  onCleanup(() => finish(false));
};
