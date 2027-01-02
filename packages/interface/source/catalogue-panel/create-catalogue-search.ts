import type { CatalogueNode } from '@volt/world';
import { type Accessor, createMemo, createSignal, useContext } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { TextReplacements } from '../text-replacing.ts';
import { indexPagesByOffer, type SearchResult, searchCatalogue } from './search-catalogue.ts';

const SHORTEST_SEARCH = 3;
const NO_RESULT: SearchResult = { offers: [], shownNodes: new Set() };

const readNeedle = (text: string): string => text.trim().toLowerCase();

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
  const [needle, setNeedle] = createSignal('');
  const [isShown, setIsShown] = createSignal(false);
  const [hasSearched, setHasSearched] = createSignal(false);
  const { search: searchTitle } = useContext(TextReplacements);
  const loadedTitles = createMemo(() => (hasSearched() ? loadOfferTitles() : []));
  const offerTitles = createMemo(() =>
    loadedTitles().map((offer) => ({ offer, searchedTitle: `${offer.searched}\n${offer.className.toLowerCase()}` })),
  );
  const pagesByOffer = createMemo(() => indexPagesByOffer(tabs()));
  const result = createMemo(() =>
    needle() === ''
      ? NO_RESULT
      : searchCatalogue(
          { tabs: tabs(), pagesByOffer: pagesByOffer(), offerTitles: offerTitles(), searchTitle },
          needle(),
        ),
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
      const wanted = readNeedle(text);
      setTyped(text);
      if (wanted === '' || wanted.length >= SHORTEST_SEARCH) search(wanted);
    },
    submit: () => search(readNeedle(typed())),
    hide: () => setIsShown(false),
  };
};
