import type { CatalogueNode } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import { TextField } from '../text-field/text-field.tsx';
import { type CataloguePath, searchPages } from './catalogue-path.ts';
import styles from './page-browser.module.css';
import { PageTree } from './page-tree.tsx';

interface PageBrowserProps {
  readonly nodes: readonly CatalogueNode[];
  readonly path: CataloguePath;
  readonly locateImage: (path: string) => string;
  readonly onOpen: (node: CatalogueNode) => void;
  readonly onCollapse: (path: CataloguePath) => void;
}

export const PageBrowser = (props: PageBrowserProps) => {
  const [searchText, setSearchText] = createSignal('');
  const wantedText = () => searchText().trim().toLowerCase();
  return (
    <div class={styles['browser']}>
      <TextField type="search" label="Search pages" onInput={setSearchText} />
      <div class={styles['pages']}>
        <Show
          when={wantedText()}
          fallback={
            <PageTree
              nodes={props.nodes}
              depth={1}
              path={props.path}
              locateImage={props.locateImage}
              onOpen={props.onOpen}
              onCollapse={props.onCollapse}
            />
          }
        >
          {(text) => (
            <For each={searchPages(props.nodes, text())} fallback={<p>No pages found.</p>}>
              {(node) => (
                <button class={styles['found']} type="button" onClick={() => props.onOpen(node)}>
                  {node.title}
                </button>
              )}
            </For>
          )}
        </Show>
      </div>
    </div>
  );
};
