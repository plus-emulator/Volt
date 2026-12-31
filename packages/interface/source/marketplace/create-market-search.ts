import type { MarketSearch } from '@volt/world';
import { type Accessor, createSignal, onCleanup, onSettled } from 'solid-js';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { FIRST_SEARCH } from './market-filters.tsx';

interface OngoingSearch {
  readonly status: Accessor<string>;
  readonly start: (wanted: MarketSearch) => void;
  readonly repeat: () => void;
}

const describeResult = (readText: TextReader, foundCount: number, shownCount: number): string => {
  if (foundCount === 0) return readText('catalog.marketplace.no_items');
  const found = readText('catalog.marketplace.items_found', { count: foundCount });
  if (shownCount === 0 || shownCount >= foundCount) return found;
  return `${found}. ${readText('catalog.marketplace.items_shown', { count: shownCount })}.`;
};

export const createMarketSearch = ({ commands, marketplace }: MarketplaceControls): OngoingSearch => {
  const readText = useWindowTexts();
  const [isWaiting, setIsWaiting] = createSignal(true);
  let search = FIRST_SEARCH;
  const start = (wanted: MarketSearch): void => {
    search = wanted;
    setIsWaiting(true);
    commands.search(wanted);
  };
  const repeat = (): void => start(search);
  onCleanup(
    marketplace.subscribe(({ kind }) => {
      if (kind === 'offersFound') setIsWaiting(false);
    }),
  );
  onSettled(() => commands.search(search));
  return {
    status: () =>
      isWaiting()
        ? readText('catalog.marketplace.searching')
        : describeResult(readText, marketplace.offerCount, marketplace.offers?.length ?? 0),
    start,
    repeat,
  };
};
