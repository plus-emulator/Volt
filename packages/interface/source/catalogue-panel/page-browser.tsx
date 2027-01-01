import type { CatalogueNode } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { ClearButton } from '../search-row/clear-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { Well } from '../well/well.tsx';
import type { CataloguePath } from './catalogue-path.ts';
import type { CatalogueSearch } from './create-catalogue-search.ts';
import { FoundPages } from './found-pages.tsx';
import styles from './page-browser.module.css';
import { PageTree } from './page-tree.tsx';

interface PageBrowserProps {
  readonly tabs: readonly CatalogueNode[];
  readonly path: CataloguePath;
  readonly search: CatalogueSearch;
  readonly controls: Pick<HotelControls, 'locateImage'>;
  readonly onOpen: (node: CatalogueNode, chosenOfferId?: number) => void;
  readonly isFolded: boolean;
  readonly onFold: (path: CataloguePath) => void;
}

const SearchBox = (props: Pick<PageBrowserProps, 'search'>) => {
  const readText = useWindowTexts();
  const [box, setBox] = createSignal<HTMLDivElement>();
  const clearSearch = (): void => {
    props.search.type('');
    box()?.querySelector('input')?.focus();
  };
  return (
    <div class={styles['search']} ref={setBox}>
      <TextField
        type="text"
        label={readText('catalog.search')}
        text={props.search.typed()}
        onInput={props.search.type}
        onEnter={props.search.submit}
      />
      <Show when={props.search.typed()} fallback={<ArtIcon name="pen" title="" />}>
        <ClearButton onPress={clearSearch} />
      </Show>
    </div>
  );
};

export const PageBrowser = (props: PageBrowserProps) => {
  const readText = useWindowTexts();
  const etchedField = useEtchedField();
  const nodes = () => props.path[0]?.children ?? [];
  const isSearching = () => props.search.needle() !== '';
  loadPanelArt('shop');
  return (
    <Show when={nodes().length > 0}>
      <nav class={[styles['browser'], etchedField]} aria-label="Pages">
        <SearchBox search={props.search} />
        <Well>
          <div class={styles['pages']}>
            <Loading fallback={<p>{readText('generic.loading')}</p>}>
              <Show
                when={isSearching()}
                fallback={
                  <PageTree
                    nodes={nodes()}
                    depth={1}
                    path={props.path}
                    locateImage={props.controls.locateImage}
                    onOpen={props.onOpen}
                    isFolded={props.isFolded}
                    onFold={props.onFold}
                  />
                }
              >
                <FoundPages
                  tabs={props.tabs}
                  shownNodes={props.search.result().shownNodes}
                  openNode={props.path.at(-1)}
                  locateImage={props.controls.locateImage}
                  onOpen={props.onOpen}
                />
              </Show>
            </Loading>
          </div>
        </Well>
      </nav>
    </Show>
  );
};
