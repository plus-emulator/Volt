import type { CatalogueNode } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { ClearButton } from '../search-row/clear-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { Well } from '../well/well.tsx';
import type { CataloguePath } from './catalogue-path.ts';
import type { CatalogueSearch } from './create-catalogue-search.ts';
import styles from './page-browser.module.css';
import { PageTree } from './page-tree.tsx';

interface PageBrowserProps {
  readonly tabs: readonly CatalogueNode[];
  readonly path: CataloguePath;
  readonly search: CatalogueSearch;
  readonly controls: CatalogueControls;
  readonly onOpen: (node: CatalogueNode, chosenOfferId?: number) => void;
  readonly isFolded: boolean;
  readonly onFold: (path: CataloguePath) => void;
}

export const PageBrowser = (props: PageBrowserProps) => {
  const readText = useWindowTexts();
  const etchedField = useEtchedField();
  const nodes = () => props.path[0]?.children ?? [];
  const isSearching = () => props.search.needle() !== '';
  const [searchBox, setSearchBox] = createSignal<HTMLDivElement>();
  const clearSearch = (): void => {
    props.search.type('');
    searchBox()?.querySelector('input')?.focus();
  };
  loadPanelArt('shop');
  return (
    <Show when={nodes().length > 0}>
      <nav class={[styles['browser'], etchedField]} aria-label="Pages">
        <div class={styles['search']} ref={setSearchBox}>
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
        <Well>
          <div class={styles['pages']}>
            <Loading fallback={<p>{readText('generic.loading')}</p>}>
              <PageTree
                nodes={isSearching() ? props.tabs : nodes()}
                depth={isSearching() ? 0 : 1}
                path={props.path}
                shownNodes={isSearching() ? props.search.result().shownNodes : undefined}
                locateImage={props.controls.locateImage}
                onOpen={props.onOpen}
                isFolded={props.isFolded}
                onFold={props.onFold}
              />
            </Loading>
          </div>
        </Well>
      </nav>
    </Show>
  );
};
