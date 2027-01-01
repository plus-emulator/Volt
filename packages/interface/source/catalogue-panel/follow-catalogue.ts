import type { CatalogueNode, CataloguePage } from '@volt/world';
import { type Accessor, createEffect, createMemo, createSignal, onCleanup, onSettled } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { PanelOpening } from '../hotel-panels/panel-names.ts';
import { findPath, listVisibleChildren } from './catalogue-path.ts';
import { createPagePath, type PagePath } from './create-page-path.ts';

const OFFER_LINK = /^offerId\/(\d+)$/;

export interface OpenedCatalogue {
  readonly controls: CatalogueControls;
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
  const { catalogue, pages } = props.controls;
  const [tabs, setTabs] = createSignal<readonly CatalogueNode[]>([]);
  const [page, setPage] = createSignal(catalogue.page);
  const pagePath = createPagePath(page, pages.openPage);
  const { follow, path } = pagePath;
  const open = (isWanted: (node: CatalogueNode) => boolean, chosenOfferId?: number): void => {
    const wantedPath = findPath(catalogue.nodes ?? [], isWanted);
    if (wantedPath) follow(wantedPath, chosenOfferId);
  };
  const openLink = (wantedLink: string | undefined, listedTabs: readonly CatalogueNode[]): void => {
    const shownPath = findPath(listedTabs, ({ pageId }) => pageId === catalogue.page?.id) ?? listedTabs.slice(0, 1);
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
    createMemo(() => props.opening),
    (reopened) => {
      if (reopened?.section && catalogue.nodes) openLink(reopened.section, tabs());
    },
    { defer: true },
  );

  return { ...pagePath, tabs, page, open };
};
