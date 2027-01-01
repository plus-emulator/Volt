import type { CatalogueNode, CataloguePage } from '@volt/world';
import { type Accessor, createEffect, createSignal, onCleanup, onSettled } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { PanelOpening } from '../panel-names.ts';
import { findFirstPage, findPath, listVisibleChildren } from './catalogue-path.ts';
import { createPagePath, type PagePath } from './create-page-path.ts';

const OFFER_LINK = /^offerId\/(\d+)$/;

export interface OpenedCatalogue {
  readonly controls: HotelControls;
  readonly opening?: PanelOpening | undefined;
}

interface CatalogueVisit extends PagePath {
  readonly tabs: Accessor<readonly CatalogueNode[]>;
  readonly page: Accessor<CataloguePage | undefined>;
  readonly open: (isWanted: (node: CatalogueNode) => boolean, chosenOfferId?: number) => void;
}

const findLinkedPage = (nodes: readonly CatalogueNode[], wantedLink: string) => {
  const [, digits] = OFFER_LINK.exec(wantedLink) ?? [];
  const offerId = digits === undefined ? undefined : Number(digits);
  const path = findPath(nodes, ({ link, offerIds, pageId }) =>
    offerId === undefined ? [link, `${pageId}`].includes(wantedLink) : offerIds.includes(offerId),
  );
  return { offerId, path };
};

export const followCatalogue = (props: OpenedCatalogue): CatalogueVisit => {
  const { catalogue, pages } = props.controls.catalogue;
  const [tabs, setTabs] = createSignal<readonly CatalogueNode[]>([]);
  const [page, setPage] = createSignal(catalogue.page);
  const pagePath = createPagePath(page, pages.openPage);
  const { follow, path } = pagePath;
  const open = (isWanted: (node: CatalogueNode) => boolean, chosenOfferId?: number): void => {
    const wantedPath = findPath(catalogue.nodes ?? [], isWanted);
    if (wantedPath) follow(wantedPath, chosenOfferId);
  };
  const openLink = (wantedLink: string | undefined, listedTabs: readonly CatalogueNode[]): void => {
    const [firstTab] = listedTabs;
    const firstPath = firstTab ? findFirstPage(firstTab) : [];
    const shownPath = findPath(listedTabs, ({ pageId }) => pageId === catalogue.page?.id) ?? firstPath;
    const linked = wantedLink ? findLinkedPage(catalogue.nodes ?? [], wantedLink) : undefined;
    follow(linked?.path ?? shownPath, linked?.offerId);
  };
  const showNodes = (): void => {
    const listedTabs = listVisibleChildren(catalogue.nodes ?? []);
    setTabs(listedTabs);
    openLink(path().length === 0 ? props.opening?.section : undefined, listedTabs);
  };

  onCleanup(
    catalogue.subscribe(({ kind }) => {
      if (kind === 'listed') showNodes();
      else if (kind === 'pageOpened') setPage(catalogue.page);
    }),
  );
  onSettled(() => {
    if (catalogue.nodes) showNodes();
    else pages.request();
  });
  createEffect(
    () => props.opening,
    (reopened) => {
      if (reopened?.section && catalogue.nodes) openLink(reopened.section, tabs());
    },
    { defer: true },
  );

  return { ...pagePath, tabs, page, open };
};
