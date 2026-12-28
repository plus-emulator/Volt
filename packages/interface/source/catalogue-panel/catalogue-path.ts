import type { CatalogueNode } from '@volt/world';

export type CataloguePath = readonly CatalogueNode[];

export const listVisibleChildren = (nodes: readonly CatalogueNode[]): readonly CatalogueNode[] =>
  nodes.filter(({ isVisible }) => isVisible);

export const findPath = (
  nodes: readonly CatalogueNode[],
  isWanted: (node: CatalogueNode) => boolean,
): CataloguePath | undefined => {
  for (const node of nodes) {
    if (isWanted(node)) return [node];
    const childPath = findPath(node.children, isWanted);
    if (childPath) return [node, ...childPath];
  }
  return undefined;
};

export const findFirstPage = (node: CatalogueNode): CataloguePath => {
  const [firstChild] = listVisibleChildren(node.children);
  return firstChild ? [node, firstChild] : [node];
};

export const searchPages = (nodes: readonly CatalogueNode[], searchText: string): readonly CatalogueNode[] =>
  listVisibleChildren(nodes).flatMap((node) => [
    ...(node.pageId > 0 && node.title.toLowerCase().includes(searchText) ? [node] : []),
    ...searchPages(node.children, searchText),
  ]);
