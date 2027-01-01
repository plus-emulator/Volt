import { type Catalogue, type CatalogueOffer, findSingleProduct, priceOffer, type PurchaseRefusal } from '@volt/world';
import { createEffect, createSignal, onCleanup } from 'solid-js';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { flyShownPicture } from '../toolbar-flight/fly-shown-picture.ts';
import { createShortage, type Shortage } from './create-shortage.ts';

interface PurchaseTarget {
  readonly pageId: number;
  readonly offer: CatalogueOffer;
}

interface PurchaseOutcome {
  readonly successNotice?: string | undefined;
  readonly onBought?: () => void;
  readonly onRefused?: (refusal: PurchaseRefusal) => void;
}

interface PurchaseDetails {
  readonly quantity: number;
  readonly request: string;
}

export interface OngoingPurchase extends Pick<Confirmation, 'stage' | 'notice' | 'cancel'>, Shortage {
  readonly holdPicture: (picture: Element) => void;
  readonly start: (quantity: number) => void;
  readonly confirm: (details: PurchaseDetails) => void;
}

const isEffect = (offer: CatalogueOffer): boolean => findSingleProduct(offer)?.kind === 'effect';

const REFUSAL_TEXTS = {
  unavailable: 'catalog.alert.purchaseerror.description',
  rejected: 'catalog.alert.purchaseerror.description',
  credits: 'catalog.alert.notenough.title',
  points: 'catalog.alert.purchaseerror.description',
  owned: 'catalog.alert.purchaseerror.badgeexists.description',
  undelivered: 'catalog.alert.purchaseerror.description',
  recipient: 'catalog.gift_wrapping.receiver_not_found.info',
  blocked: 'catalog.alert.purchaseerror.description.13',
} as const satisfies Record<PurchaseRefusal, string>;

const [isPurchaseOut, setPurchaseOut] = createSignal(false);

export { isPurchaseOut };

export const describePurchaseRefusal = (readText: TextReader, refusal: PurchaseRefusal): string =>
  readText(REFUSAL_TEXTS[refusal]);

export const createPurchaseConfirmation = (
  catalogue: Catalogue,
  { onBought, onRefused, successNotice = '' }: PurchaseOutcome = {},
): Confirmation => {
  const readText = useWindowTexts();
  const confirmation = createConfirmation(() => describePurchaseRefusal(readText, 'unavailable'));
  onCleanup(
    catalogue.subscribe((change) => {
      if (confirmation.stage() !== 'waiting') return;
      if (change.kind === 'purchaseRefused') {
        confirmation.settle(describePurchaseRefusal(readText, change.reason));
        onRefused?.(change.reason);
      } else if (change.kind === 'purchaseCompleted') {
        confirmation.settle(successNotice);
        onBought?.();
      }
    }),
  );
  createEffect(confirmation.stage, (stage) => {
    if (stage !== 'waiting') return undefined;
    setPurchaseOut(true);
    return () => setPurchaseOut(false);
  });
  return {
    ...confirmation,
    stage: () => (confirmation.stage() === 'confirming' && isPurchaseOut() ? 'waiting' : confirmation.stage()),
    send: (sendCommand) => {
      if (!isPurchaseOut()) confirmation.send(sendCommand);
    },
  };
};

export const createPurchase = (
  controls: Pick<HotelControls, 'catalogue' | 'purse'>,
  readTarget: () => PurchaseTarget,
): OngoingPurchase => {
  let picture: Element | undefined;
  const { purse } = controls;
  const { catalogue } = controls.catalogue;
  const { ask, cancel, notice, send, stage } = createPurchaseConfirmation(catalogue, {
    onBought: () => flyShownPicture(picture, isEffect(readTarget().offer) ? 'me' : 'inventory'),
  });
  const { canPay, dismissShortage, shortCurrency } = createShortage(purse);
  return {
    stage,
    notice,
    cancel,
    holdPicture: (element) => (picture = element),
    shortCurrency,
    dismissShortage,
    start: (quantity) => {
      if (canPay(priceOffer(readTarget().offer, quantity))) ask();
    },
    confirm: ({ quantity, request }) =>
      send(() => {
        const { offer, pageId } = readTarget();
        controls.catalogue.commands.buy({ pageId, offerId: offer.id, request, quantity });
      }),
  };
};
