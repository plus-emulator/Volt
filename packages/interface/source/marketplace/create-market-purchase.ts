import type { MarketOffer, MarketPurchaseRefusal } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';
import { describePurchaseRefusal } from '../catalogue-panel/create-purchase.ts';
import { createShortage, type Shortage } from '../catalogue-panel/create-shortage.ts';
import { createConfirmation } from '../create-confirmation.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { priceInCredits } from '../price-in-credits.ts';
import { useWindowTexts } from '../window-texts.tsx';

type ShownRefusal = Extract<MarketPurchaseRefusal, 'gone' | 'replaced'>;

export interface MarketPurchase {
  readonly asked: Accessor<MarketOffer | undefined>;
  readonly refusal: Accessor<ShownRefusal | undefined>;
  readonly silence: Accessor<string>;
  readonly shortage: Shortage;
  readonly start: (offer: MarketOffer) => void;
  readonly confirm: () => void;
  readonly cancel: () => void;
  readonly forgetRefusal: () => void;
}

export const createMarketPurchase = (
  { marketplace: { commands, marketplace }, purse }: Pick<HotelControls, 'marketplace' | 'purse'>,
  onSettle: () => void,
): MarketPurchase => {
  const readText = useWindowTexts();
  const { canPay, showShortage, ...shortage } = createShortage(purse);
  const [offer, setOffer] = createSignal<MarketOffer>();
  const [refusal, setRefusal] = createSignal<ShownRefusal>();
  const confirmation = createConfirmation(() => describePurchaseRefusal(readText, 'unavailable'));
  onCleanup(
    marketplace.subscribe((change) => {
      if (change.kind !== 'purchaseAnswered' || change.offerId !== offer()?.id || confirmation.stage() !== 'waiting') {
        return;
      }
      confirmation.settle('');
      if (change.refusal === 'credits') showShortage('credits');
      if (change.refusal === 'gone' || change.refusal === 'replaced') setRefusal(change.refusal);
      onSettle();
    }),
  );
  return {
    asked: () => (confirmation.stage() === 'confirming' ? offer() : undefined),
    refusal,
    silence: confirmation.notice,
    shortage,
    start: (wanted) => {
      if (confirmation.stage() === 'waiting' || !canPay(priceInCredits(wanted.price))) return;
      setOffer(wanted);
      confirmation.ask();
    },
    confirm: () => {
      const wanted = offer();
      if (wanted) confirmation.send(() => commands.buy(wanted.id));
    },
    cancel: confirmation.cancel,
    forgetRefusal: () => setRefusal(undefined),
  };
};
