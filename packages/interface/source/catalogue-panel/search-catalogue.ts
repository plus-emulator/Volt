import type { CatalogueNode } from '@volt/world';
import type { OfferTitle } from '../catalogue-controls.ts';
import { listVisibleChildren } from './catalogue-path.ts';

export interface CatalogueMatch {
  readonly title: string;
  readonly iconUrl: string;
  readonly node: CatalogueNode;
  readonly offerId?: number;
}

const listPages = (nodes: readonly CatalogueNode[]): readonly CatalogueNode[] =>
  listVisibleChildren(nodes).flatMap((node) => [...(node.pageId > 0 ? [node] : []), ...listPages(node.children)]);

export const listMatches = (
  nodes: readonly CatalogueNode[],
  offerTitles: readonly OfferTitle[],
  locateImage: (path: string) => string,
): readonly CatalogueMatch[] => {
  const pages = listPages(nodes);
  const pagesByOffer = new Map(pages.flatMap((node) => node.offerIds.map((offerId) => [offerId, node])));
  return [
    ...pages.map((node) => ({
      title: node.title,
      iconUrl: locateImage(`catalogue/icon_${node.iconNumber}.png`),
      node,
    })),
    ...offerTitles.flatMap((offer) => {
      const node = pagesByOffer.get(offer.offerId);
      return node ? [{ ...offer, node }] : [];
    }),
  ];
};
