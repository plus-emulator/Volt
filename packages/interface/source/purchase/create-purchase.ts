import { type Catalogue, type CatalogueOffer, findSingleProduct, priceOffer, type PurchaseRefusal } from '@volt/world';
import { type Accessor, createEffect, createSignal, onCleanup } from 'solid-js';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { flyShownPicture } from '../toolbar-flight/fly-shown-picture.ts';
import { createShortage, type Shortage } from './create-shortage.ts';
import { followRaffle, type RaffleOutcome } from './follow-raffle.ts';

interface PurchaseTarget {
  readonly pageId: number;
  readonly offer: CatalogueOffer;
}

export interface PurchaseConfirmation extends Confirmation {
  readonly isInRaffle: Accessor<boolean>;
}

interface PurchaseOutcome extends RaffleOutcome {
  readonly successNotice?: string | undefined;
  readonly onRefused?: (refusal: PurchaseRefusal) => void;
}

interface PurchaseDetails {
  readonly quantity: number;
  readonly request: string;
}

export interface OngoingPurchase
  extends Pick<PurchaseConfirmation, 'stage' | 'notice' | 'cancel' | 'isInRaffle'>,
    Shortage {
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
  alreadyEntered: 'catalog.alert.purchaseerror.description.6',
  drawing: 'catalog.alert.purchaseerror.description.12',
} as const satisfies Record<PurchaseRefusal, string>;

const [isPurchaseOut, setPurchaseOut] = createSignal(false);

export { isPurchaseOut };

export const describePurchaseRefusal = (readText: TextReader, refusal: PurchaseRefusal): string =>
  readText(REFUSAL_TEXTS[refusal]);

export const createPurchaseConfirmation = (
  catalogue: Catalogue,
  { onBought, onRaffleLeft, onRefused, successNotice = '' }: PurchaseOutcome = {},
): PurchaseConfirmation => {
  const readText = useWindowTexts();
  const confirmation = createConfirmation(() => describePurchaseRefusal(readText, 'unavailable'));
  const raffle = followRaffle(catalogue, confirmation, { onBought, onRaffleLeft });
  onCleanup(
    catalogue.subscribe((change) => {
      if (confirmation.stage() !== 'waiting') return;
      if (change.kind === 'purchaseRefused') {
        confirmation.settle(describePurchaseRefusal(readText, change.reason));
        onRefused?.(change.reason);
      } else if (change.kind === 'purchaseCompleted') {
        confirmation.settle(successNotice);
        onBought?.();
      } else if (change.kind === 'purchaseWithdrawn') {
        confirmation.settle('');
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
    isInRaffle: raffle.isInRaffle,
    cancel: () => {
      raffle.leave();
      confirmation.cancel();
    },
    stage: () => (confirmation.stage() === 'confirming' && isPurchaseOut() ? 'waiting' : confirmation.stage()),
    send: (sendCommand) => {
      if (!isPurchaseOut()) confirmation.send(sendCommand);
    },
  };
};

export const createPurchase = (
  controls: Pick<HotelControls, 'announcements' | 'catalogue' | 'purse'>,
  readTarget: () => PurchaseTarget,
): OngoingPurchase => {
  let picture: Element | undefined;
  const { purse } = controls;
  const { catalogue } = controls.catalogue;
  const { ask, cancel, isInRaffle, notice, send, stage } = createPurchaseConfirmation(catalogue, {
    onRaffleLeft: () =>
      controls.announcements.commands.add({ kind: 'arrived', news: { kind: 'raffle', outcome: 'ongoing' } }),
    onBought: () => flyShownPicture(picture, isEffect(readTarget().offer) ? 'me' : 'inventory'),
  });
  const { canPay, dismissShortage, shortCurrency } = createShortage(purse);
  return {
    stage,
    notice,
    cancel,
    isInRaffle,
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
