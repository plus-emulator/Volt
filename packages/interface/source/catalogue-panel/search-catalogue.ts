import type { CatalogueNode } from '@volt/world';
import type { OfferTitle } from '../catalogue-controls.ts';
import { listVisibleChildren } from './catalogue-path.ts';

export interface SearchedOffer extends OfferTitle {
  readonly node: CatalogueNode;
}

export interface SearchResult {
  readonly offers: readonly SearchedOffer[];
  readonly shownNodes: ReadonlySet<CatalogueNode>;
}

const MOST_OFFERS = 400;
const NAME_SPACING = /[\s_-]+/g;
const WAREHOUSE_CLASS = 'bc_';

const listPages = (nodes: readonly CatalogueNode[]): readonly CatalogueNode[] =>
  listVisibleChildren(nodes).flatMap((node) => [...(node.pageId > 0 ? [node] : []), ...listPages(node.children)]);

export const indexPagesByOffer = (tabs: readonly CatalogueNode[]): ReadonlyMap<number, CatalogueNode> =>
  new Map(listPages(tabs).flatMap((node) => node.offerIds.map((offerId) => [offerId, node])));

const showSubtree = (node: CatalogueNode, shownNodes: Set<CatalogueNode>): void => {
  if (node.pageId > 0) shownNodes.add(node);
  for (const child of listVisibleChildren(node.children)) showSubtree(child, shownNodes);
};

const hasMarkedMatches = (
  nodes: readonly CatalogueNode[],
  isMatch: (node: CatalogueNode) => boolean,
  shownNodes: Set<CatalogueNode>,
): boolean => {
  let hasMatch = false;
  for (const node of listVisibleChildren(nodes)) {
    if (node.pageId > 0 && isMatch(node)) {
      showSubtree(node, shownNodes);
      hasMatch = true;
    } else if (hasMarkedMatches(node.children, isMatch, shownNodes)) {
      if (node.pageId > 0) shownNodes.add(node);
      hasMatch = true;
    }
  }
  return hasMatch;
};

interface SearchedCatalogue {
  readonly tabs: readonly CatalogueNode[];
  readonly pagesByOffer: ReadonlyMap<number, CatalogueNode>;
  readonly offerTitles: readonly { readonly offer: OfferTitle; readonly searchedTitle: string }[];
}

export const searchCatalogue = (
  { offerTitles, pagesByOffer, tabs }: SearchedCatalogue,
  needle: string,
): SearchResult => {
  const offers: SearchedOffer[] = [];
  const foundOfferIds = new Set<number>();
  for (const { offer, searchedTitle } of offerTitles) {
    const node = pagesByOffer.get(offer.offerId);
    if (!node || !searchedTitle.includes(needle)) continue;
    foundOfferIds.add(offer.offerId);
    if (!offer.className.startsWith(WAREHOUSE_CLASS) && offers.push({ ...offer, node }) >= MOST_OFFERS) break;
  }
  const isMatch = ({ link, offerIds, title }: CatalogueNode): boolean =>
    offerIds.some((offerId) => foundOfferIds.has(offerId)) ||
    `${title} ${link}`.toLowerCase().replace(NAME_SPACING, '').includes(needle);
  const shownNodes = new Set<CatalogueNode>();
  hasMarkedMatches(tabs, isMatch, shownNodes);
  return { offers, shownNodes };
};

export const listShownNodes = (
  nodes: readonly CatalogueNode[],
  shownNodes: ReadonlySet<CatalogueNode>,
): readonly CatalogueNode[] =>
  listVisibleChildren(nodes).flatMap((node) =>
    shownNodes.has(node) ? [node] : listShownNodes(node.children, shownNodes),
  );
