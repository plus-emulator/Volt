import type { CatalogueNode } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { CataloguePath } from './catalogue-path.ts';
import { CatalogueSearch } from './catalogue-search.tsx';
import styles from './page-browser.module.css';
import { PageTree } from './page-tree.tsx';

interface PageBrowserProps {
  readonly tabs: readonly CatalogueNode[];
  readonly path: CataloguePath;
  readonly searchedText: string;
  readonly controls: CatalogueControls;
  readonly onOpen: (node: CatalogueNode, chosenOfferId?: number) => void;
  readonly onCollapse: (path: CataloguePath) => void;
}

export const PageBrowser = (props: PageBrowserProps) => {
  const nodes = () => props.path[0]?.children ?? [];
  return (
    <Show when={nodes().length > 0 || props.searchedText !== ''}>
      <div class={styles['browser']}>
        <Show
          when={props.searchedText}
          fallback={
            <PageTree
              nodes={nodes()}
              depth={1}
              path={props.path}
              locateImage={props.controls.locateImage}
              onOpen={props.onOpen}
              onCollapse={props.onCollapse}
            />
          }
        >
          {(text) => (
            <Loading fallback={<p>Searching…</p>}>
              <CatalogueSearch nodes={props.tabs} text={text()} controls={props.controls} onOpen={props.onOpen} />
            </Loading>
          )}
        </Show>
      </div>
    </Show>
  );
};
