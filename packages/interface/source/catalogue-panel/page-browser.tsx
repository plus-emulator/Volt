import type { CatalogueNode } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { Well } from '../well/well.tsx';
import type { CataloguePath } from './catalogue-path.ts';
import { CatalogueSearch } from './catalogue-search.tsx';
import styles from './page-browser.module.css';
import { PageTree } from './page-tree.tsx';

interface PageBrowserProps {
  readonly tabs: readonly CatalogueNode[];
  readonly path: CataloguePath;
  readonly controls: CatalogueControls;
  readonly onOpen: (node: CatalogueNode, chosenOfferId?: number) => void;
  readonly onCollapse: (path: CataloguePath) => void;
}

export const PageBrowser = (props: PageBrowserProps) => {
  const nodes = () => props.path[0]?.children ?? [];
  const [searchText, setSearchText] = createSignal('');
  return (
    <Show when={nodes().length > 0}>
      <nav class={styles['browser']} aria-label="Pages">
        <div class={styles['search']}>
          <TextField type="search" label="Search here" onInput={setSearchText} />
          <ArtIcon name="pen" title="" />
        </div>
        <Well>
          <Show
            when={searchText().trim().toLowerCase()}
            fallback={
              <div class={styles['pages']}>
                <PageTree
                  nodes={nodes()}
                  depth={1}
                  path={props.path}
                  locateImage={props.controls.locateImage}
                  onOpen={props.onOpen}
                  onCollapse={props.onCollapse}
                />
              </div>
            }
          >
            {(text) => (
              <Loading fallback={<p>Searching…</p>}>
                <CatalogueSearch nodes={props.tabs} text={text()} controls={props.controls} onOpen={props.onOpen} />
              </Loading>
            )}
          </Show>
        </Well>
      </nav>
    </Show>
  );
};
