import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createMemo, createSignal, untrack } from 'solid-js';
import {
  askSell,
  bucketMessage,
  type BucketRow,
  fishMessage,
  type FishView,
  type Price,
  type Rarity,
  type SellAnswer,
} from './generated/messages.ts';

export interface BucketEntry {
  readonly fish: FishView;
  readonly count: number;
  readonly bestGrams: number;
  readonly isKnown: boolean;
}

export interface FishBucket {
  readonly entries: Accessor<readonly BucketEntry[]>;
  readonly isSelling: Accessor<boolean>;
  readonly findFish: (id: number) => FishView | undefined;
  readonly sell: (fish: FishView | undefined) => Promise<void>;
}

const EVERY_FISH = 0;
const RARITIES: readonly Rarity[] = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

const listEntries = (allFish: readonly FishView[], rows: readonly BucketRow[]): readonly BucketEntry[] => {
  const rowsByFish = new Map(rows.map((row) => [row.fishId, row]));
  return allFish
    .map((fish) => {
      const { bestGrams = 0, caught = 0, count = 0 } = rowsByFish.get(fish.id) ?? {};
      return { fish, count, bestGrams, isKnown: caught > 0 };
    })
    .filter(({ fish, isKnown }) => isKnown || fish.catchable)
    .toSorted(
      (first, second) =>
        Number(second.isKnown) - Number(first.isKnown) ||
        RARITIES.indexOf(second.fish.rarity) - RARITIES.indexOf(first.fish.rarity) ||
        first.fish.name.localeCompare(second.fish.name),
    );
};

export const sumPrices = (entries: readonly BucketEntry[]): readonly Price[] => {
  const amounts = new Map<number, number>();
  for (const { count, fish } of entries) {
    const { amount, currency } = fish.price;
    if (count * amount > 0) amounts.set(currency, (amounts.get(currency) ?? 0) + count * amount);
  }
  return [...amounts]
    .map(([currency, amount]) => ({ currency, amount }))
    .toSorted((first, second) => first.currency - second.currency);
};

export const createFishBucket = (hotel: PluginApi): FishBucket => {
  const { describeCurrency, locateFile, messages, notices, sounds, state, text } = hotel;
  const [allFish, setAllFish] = createSignal<readonly FishView[]>([]);
  const [rows, setRows] = createSignal<readonly BucketRow[]>([]);
  const [isSelling, setIsSelling] = createSignal(false);
  messages.listen(fishMessage, ({ fish }) => setAllFish(fish));
  messages.listen(bucketMessage, (bucket) => setRows(bucket.rows));

  const report = async (answer: SellAnswer | undefined, creditsBefore: number): Promise<void> => {
    const { error = 'no_answer', paid = [], sold = 0 } = answer ?? {};
    if (sold > 0) {
      if (state.credits() === creditsBefore) sounds.play('credits');
      const prices = paid.map(
        ({ amount, currency }) => `${amount.toLocaleString()} ${describeCurrency(currency).name}`,
      );
      notices.show(text('sell.done', { count: sold, paid: prices.join(', ') }), locateFile('img/icon.png'));
    }
    if (error !== '') await notices.alert({ title: text('bucket'), text: text(`error.${error}`) });
  };

  const sell: FishBucket['sell'] = async (fish) => {
    const isSure = await notices.confirm({
      title: text('bucket'),
      text: fish ? text('sell.confirm', { name: fish.name }) : text('sell.confirm_all'),
      acceptTitle: text('bucket.sell'),
      declineTitle: text('cancel'),
    });
    if (!isSure || isSelling()) return;
    setIsSelling(true);
    const creditsBefore = state.credits();
    const answer = await messages.ask(askSell({ fishId: fish?.id ?? EVERY_FISH }));
    setIsSelling(false);
    await report(answer, creditsBefore);
  };

  return {
    entries: createMemo(() => listEntries(allFish(), rows())),
    isSelling,
    findFish: (id) => untrack(allFish).find((fish) => fish.id === id),
    sell,
  };
};
