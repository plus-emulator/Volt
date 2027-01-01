import type { CatalogueOffer } from '@volt/world';
import { createEffect, onCleanup } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { OngoingPurchase } from './create-purchase.ts';

interface PlacedOffer {
  readonly controls: Pick<CatalogueControls, 'placement'>;
  readonly offer: CatalogueOffer;
}

export const followOfferPlacement = (props: PlacedOffer, purchase: OngoingPurchase): void => {
  const { finish, placedOfferId } = props.controls.placement;
  const isPlaced = () => placedOfferId() === props.offer.id;
  const end = (isBought: boolean): void => {
    if (isPlaced()) finish(isBought);
  };
  createEffect(isPlaced, (isWaiting) => {
    if (isWaiting) purchase.start(1);
  });
  createEffect(purchase.shortCurrency, (currency) => {
    if (currency) end(false);
  });
  createEffect(purchase.stage, (stage, previous) => {
    if (stage === 'choosing' && previous !== undefined) end(previous === 'waiting' && purchase.notice() === '');
  });
  onCleanup(() => end(false));
};
