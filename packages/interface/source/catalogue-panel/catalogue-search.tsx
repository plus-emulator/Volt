import type { CatalogueNode } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './catalogue-search.module.css';
import { listMatches } from './search-catalogue.ts';

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 40;

interface CatalogueSearchProps {
  readonly nodes: readonly CatalogueNode[];
  readonly text: string;
  readonly controls: Pick<CatalogueControls, 'loadOfferTitles' | 'locateImage'>;
  readonly onOpen: (node: CatalogueNode, chosenOfferId: number | undefined) => void;
}

export const CatalogueSearch = (props: CatalogueSearchProps) => {
  const offerTitles = createMemo(() => props.controls.loadOfferTitles());
  const searchedMatches = createMemo(() =>
    listMatches(props.nodes, offerTitles(), props.controls.locateImage).map((match) => ({
      match,
      searchedTitle: match.title.toLowerCase(),
    })),
  );
  const matches = createMemo(() =>
    searchedMatches()
      .filter(({ searchedTitle }) => searchedTitle.includes(props.text))
      .map(({ match }) => match),
  );
  return (
    <Show when={matches().length > 0} fallback={<p class={styles['notice']}>Nothing found.</p>}>
      <VirtualGrid entries={matches()} cellHeight={ROW_HEIGHT}>
        {(match) => (
          <button
            class={styles['match']}
            type="button"
            title={match().title}
            onClick={() => props.onOpen(match().node, match().offerId)}
          >
            <img class={styles['icon']} src={match().iconUrl} alt="" />
            <span class={styles['title']}>{match().title}</span>
          </button>
        )}
      </VirtualGrid>
    </Show>
  );
};
