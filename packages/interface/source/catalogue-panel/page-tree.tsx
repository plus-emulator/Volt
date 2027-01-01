import type { CatalogueNode } from '@volt/world';
import { For, Show } from 'solid-js';
import { type CataloguePath, listVisibleChildren } from './catalogue-path.ts';
import styles from './page-tree.module.css';
import { listShownNodes } from './search-catalogue.ts';

interface PageTreeProps {
  readonly nodes: readonly CatalogueNode[];
  readonly depth: number;
  readonly path: CataloguePath;
  readonly shownNodes?: ReadonlySet<CatalogueNode> | undefined;
  readonly locateImage: (path: string) => string;
  readonly onOpen: (node: CatalogueNode) => void;
  readonly isFolded: boolean;
  readonly onFold: (path: CataloguePath) => void;
}

export const PageTree = (props: PageTreeProps) => {
  const listShown = (nodes: readonly CatalogueNode[]): readonly CatalogueNode[] =>
    props.shownNodes ? listShownNodes(nodes, props.shownNodes) : listVisibleChildren(nodes);
  const isLast = (node: CatalogueNode): boolean => props.path.at(-1) === node;
  const isExpanded = (node: CatalogueNode): boolean =>
    props.shownNodes
      ? listShown(node.children).length > 0
      : props.path[props.depth] === node && !(isLast(node) && props.isFolded);
  const press = (node: CatalogueNode): void => {
    if (!props.shownNodes && isExpanded(node) && node.children.length > 0) {
      props.onFold(props.path.slice(0, props.depth + 1));
    } else {
      props.onOpen(node);
    }
  };
  return (
    <ul class={styles['nodes']}>
      <For each={listShown(props.nodes)}>
        {(node) => (
          <li>
            <button
              class={styles['node']}
              type="button"
              aria-current={isLast(node) ? 'page' : undefined}
              aria-expanded={node.children.length > 0 ? (isExpanded(node) ? 'true' : 'false') : undefined}
              onClick={() => press(node)}
            >
              <img
                class={styles['icon']}
                src={props.locateImage(`catalogue/icon_${node.iconNumber}.png`)}
                alt=""
                loading="lazy"
              />
              <span class={styles['title']} title={node.title}>
                {node.title}
              </span>
            </button>
            <Show when={isExpanded(node) && node.children.length > 0}>
              <PageTree {...props} nodes={node.children} depth={props.depth + 1} />
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
};
