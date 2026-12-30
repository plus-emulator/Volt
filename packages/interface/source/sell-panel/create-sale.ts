import { findMarketFee, type MarketplaceRules, MOST_PER_MARKET_OFFER, type SellingRefusal } from '@volt/world';
import { type Accessor, createSignal, onCleanup, onSettled } from 'solid-js';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import type { TextReader } from '../window-texts.tsx';

interface SaleOptions {
  readonly stack: FurnitureStack;
  readonly rules: MarketplaceRules;
  readonly controls: MarketplaceControls;
  readonly readText: TextReader;
}

export interface Sale {
  readonly confirmation: Confirmation;
  readonly refusal: Accessor<string>;
  readonly isAccepted: Accessor<boolean>;
  readonly hasAnswer: Accessor<boolean>;
  readonly isPriceAllowed: Accessor<boolean>;
  readonly price: Accessor<number>;
  readonly setPrice: (price: number) => number;
  readonly proceeds: Accessor<number>;
  readonly amount: Accessor<number>;
  readonly setAmount: (amount: number) => number;
  readonly mostAmount: number;
  readonly sell: () => void;
}

const SILENCE_NOTICE = 'The marketplace did not answer.';
const REFUSAL_NOTICE = 'The marketplace did not accept this.';
const SELLING_KEYS = {
  locked: 'inventory.marketplace.trading_lock.info',
  forbidden: 'inventory.marketplace.no_trading_privilege.info',
} as const satisfies Record<SellingRefusal, string>;

export const createSale = ({ controls, readText, rules, stack }: SaleOptions): Sale => {
  const { commands, marketplace } = controls;
  const { furniture, top } = stack;
  const confirmation = createConfirmation(SILENCE_NOTICE);
  const [price, setPrice] = createSignal(0);
  const [amount, setAmount] = createSignal(1);
  const [isAccepted, setIsAccepted] = createSignal(false);
  const sellingRefusal = followSource(marketplace, (source) => source.sellingRefusal);
  const mostAmount = Math.min(MOST_PER_MARKET_OFFER, furniture.length);
  let isSent = false;

  onSettled(commands.checkSelling);
  onCleanup(
    marketplace.subscribe((change) => {
      if (change.kind !== 'offerPlaced' || confirmation.stage() !== 'waiting') return;
      setIsAccepted(change.isAccepted);
      confirmation.settle(change.isAccepted ? '' : REFUSAL_NOTICE);
    }),
  );
  return {
    confirmation,
    refusal: () => {
      const refused = sellingRefusal();
      return refused ? readText(SELLING_KEYS[refused]) : '';
    },
    isAccepted,
    hasAnswer: () => isAccepted() || confirmation.notice() !== '',
    isPriceAllowed: () => price() >= rules.lowestPrice && sellingRefusal() === undefined,
    price,
    setPrice: (wanted) => setPrice(Math.min(rules.highestPrice, wanted)),
    proceeds: () => price() - findMarketFee(rules, price()),
    amount,
    setAmount: (wanted) => setAmount(Math.min(mostAmount, Math.max(1, wanted))),
    mostAmount,
    sell: () => {
      if (isSent) return;
      isSent = true;
      const furnitureIds = furniture.slice(0, amount()).map(({ id }) => id);
      confirmation.send(() => commands.sell({ kind: top.kind, price: price(), furnitureIds }));
    },
  };
};
