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
  readonly onClose: () => void;
}

export interface Sale {
  readonly confirmation: Confirmation;
  readonly notice: Accessor<string>;
  readonly canStart: Accessor<boolean>;
  readonly price: Accessor<number>;
  readonly setPrice: (price: number) => void;
  readonly proceeds: Accessor<number>;
  readonly amount: Accessor<number>;
  readonly setAmount: (amount: number) => void;
  readonly mostAmount: number;
  readonly sell: () => void;
}

const SILENCE_NOTICE = 'The marketplace did not answer.';
const REFUSAL_NOTICE = 'The marketplace did not accept this.';
const SELLING_KEYS = {
  locked: 'inventory.marketplace.trading_lock.info',
  forbidden: 'inventory.marketplace.no_trading_privilege.info',
} as const satisfies Record<SellingRefusal, string>;

export const createSale = ({ controls, onClose, readText, rules, stack }: SaleOptions): Sale => {
  const { commands, marketplace } = controls;
  const { furniture, top } = stack;
  const confirmation = createConfirmation(SILENCE_NOTICE);
  const [price, setPrice] = createSignal(rules.lowestPrice);
  const [amount, setAmount] = createSignal(1);
  const refusal = followSource(marketplace, ({ sellingRefusal }) => sellingRefusal);
  const proceeds = () => price() - findMarketFee(rules, price());

  onSettled(commands.checkSelling);
  onCleanup(
    marketplace.subscribe((change) => {
      if (change.kind !== 'offerPlaced') return;
      confirmation.settle(REFUSAL_NOTICE);
      if (change.isAccepted) onClose();
    }),
  );
  return {
    confirmation,
    notice: () => {
      const refused = refusal();
      return refused ? readText(SELLING_KEYS[refused]) : confirmation.notice();
    },
    canStart: () => refusal() === undefined && proceeds() >= 0,
    price,
    setPrice,
    proceeds,
    amount,
    setAmount,
    mostAmount: Math.min(MOST_PER_MARKET_OFFER, furniture.length),
    sell: () => {
      const furnitureIds = furniture.slice(0, amount()).map(({ id }) => id);
      confirmation.send(() => commands.sell({ kind: top.kind, price: price(), furnitureIds }));
    },
  };
};
