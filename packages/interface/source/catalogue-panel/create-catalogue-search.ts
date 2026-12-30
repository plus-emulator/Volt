import type { CatalogueNode } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { indexPagesByOffer, type SearchResult, searchCatalogue } from './search-catalogue.ts';

const SHORTEST_SEARCH = 3;
const NO_RESULT: SearchResult = { offers: [], shownNodes: new Set() };

export interface CatalogueSearch {
  readonly typed: Accessor<string>;
  readonly needle: Accessor<string>;
  readonly isShown: Accessor<boolean>;
  readonly result: Accessor<SearchResult>;
  readonly type: (text: string) => void;
  readonly submit: () => void;
  readonly hide: () => void;
}

export const createCatalogueSearch = (
  { loadOfferTitles }: Pick<CatalogueControls, 'loadOfferTitles'>,
  tabs: Accessor<readonly CatalogueNode[]>,
): CatalogueSearch => {
  const [typed, setTyped] = createSignal('');
  const [needleText, setNeedleText] = createSignal('');
  const [needle, setNeedle] = createSignal('');
  const [isShown, setIsShown] = createSignal(false);
  const [hasSearched, setHasSearched] = createSignal(false);
  const offerTitles = createMemo(async () => {
    if (!hasSearched()) return [];
    return (await loadOfferTitles()).map((offer) => ({
      offer,
      searchedTitle: `${offer.title}\n${offer.className}`.toLowerCase(),
    }));
  });
  const pagesByOffer = createMemo(() => indexPagesByOffer(tabs()));
  const result = createMemo(() =>
    needle() === ''
      ? NO_RESULT
      : searchCatalogue({ tabs: tabs(), pagesByOffer: pagesByOffer(), offerTitles: offerTitles() }, needle()),
  );
  const search = (text: string): void => {
    setNeedle(text);
    setIsShown(text !== '');
    if (text !== '') setHasSearched(true);
  };
  return {
    typed,
    needle,
    isShown,
    result,
    type: (text) => {
      const wanted = text.trim().toLowerCase();
      setTyped(text);
      setNeedleText(wanted);
      if (wanted === '' || wanted.length >= SHORTEST_SEARCH) search(wanted);
    },
    submit: () => search(needleText()),
    hide: () => setIsShown(false),
  };
};
