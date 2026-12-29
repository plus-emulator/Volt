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

export const reachPage = (path: CataloguePath): CataloguePath => {
  const folder = path.at(-1);
  const [firstChild] = listVisibleChildren(folder?.children ?? []);
  return !firstChild || (folder && folder.pageId > 0) ? path : reachPage([...path, firstChild]);
};

export const findFirstPage = (node: CatalogueNode): CataloguePath => {
  const [firstChild] = listVisibleChildren(node.children);
  return firstChild ? [node, firstChild] : [node];
};
