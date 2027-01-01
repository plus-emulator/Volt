import type { CatalogueNode } from '@volt/world';
import { For, Show } from 'solid-js';
import { type CataloguePath, listVisibleChildren } from './catalogue-path.ts';
import { PageRow } from './page-row.tsx';
import styles from './page-tree.module.css';

interface PageTreeProps {
  readonly nodes: readonly CatalogueNode[];
  readonly depth: number;
  readonly path: CataloguePath;
  readonly locateImage: (path: string) => string;
  readonly onOpen: (node: CatalogueNode) => void;
  readonly isFolded: boolean;
  readonly onFold: (path: CataloguePath) => void;
}

export const PageTree = (props: PageTreeProps) => {
  const isLast = (node: CatalogueNode): boolean => props.path.at(-1) === node;
  const isExpanded = (node: CatalogueNode): boolean =>
    props.path[props.depth] === node && !(isLast(node) && props.isFolded);
  const press = (node: CatalogueNode): void => {
    if (isExpanded(node) && node.children.length > 0) props.onFold(props.path.slice(0, props.depth + 1));
    else props.onOpen(node);
  };
  return (
    <ul class={styles['nodes']}>
      <For each={listVisibleChildren(props.nodes)}>
        {(node) => (
          <li>
            <PageRow
              node={node}
              isOpen={isLast(node)}
              isExpanded={isExpanded(node)}
              isNested={props.depth > 1}
              locateImage={props.locateImage}
              onPress={() => press(node)}
            />
            <Show when={isExpanded(node) && node.children.length > 0}>
              <PageTree {...props} nodes={node.children} depth={props.depth + 1} />
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
};
