import type { CatalogueNode, CataloguePage } from '@volt/world';
import { type Accessor, createSignal, onCleanup, onSettled } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { type CataloguePath, findPath, listVisibleChildren } from './catalogue-path.ts';
import { createPagePath, type PagePath } from './create-page-path.ts';

const OFFER_LINK = /^offerId\/(\d+)$/;

interface CatalogueVisit extends PagePath {
  readonly tabs: Accessor<readonly CatalogueNode[]>;
  readonly page: Accessor<CataloguePage | undefined>;
  readonly open: (isWanted: (node: CatalogueNode) => boolean, chosenOfferId?: number) => void;
}

export const followCatalogue = ({ catalogue, openPage, requestCatalogue }: CatalogueControls): CatalogueVisit => {
  const [tabs, setTabs] = createSignal<readonly CatalogueNode[]>([]);
  const [page, setPage] = createSignal(catalogue.page);
  const pagePath = createPagePath(page, openPage);
  const { follow } = pagePath;
  const open = (isWanted: (node: CatalogueNode) => boolean, chosenOfferId?: number): void => {
    const wantedPath = findPath(catalogue.nodes ?? [], isWanted);
    if (wantedPath) follow(wantedPath, chosenOfferId);
  };
  const openLink = (wantedLink: string, fallback: CataloguePath): void => {
    const [, digits] = OFFER_LINK.exec(wantedLink) ?? [];
    const offerId = digits === undefined ? undefined : Number(digits);
    const wantedPath = findPath(catalogue.nodes ?? [], ({ link, offerIds, pageId }) =>
      offerId === undefined ? [link, `${pageId}`].includes(wantedLink) : offerIds.includes(offerId),
    );
    follow(wantedPath ?? fallback, offerId);
  };
  const showWantedPage = (shownTabs: readonly CatalogueNode[]): void => {
    const shownPath = findPath(shownTabs, ({ pageId }) => pageId === catalogue.page?.id);
    const shownPage = shownPath ?? shownTabs.slice(0, 1);
    const wantedLink = catalogue.takeWantedPageLink();
    if (wantedLink === '') follow(shownPage);
    else openLink(wantedLink, shownPage);
  };
  const showNodes = (): void => {
    const listedTabs = listVisibleChildren(catalogue.nodes ?? []);
    setTabs(listedTabs);
    showWantedPage(listedTabs);
  };

  onCleanup(
    catalogue.subscribe(({ kind }) => {
      if (kind === 'listed') showNodes();
      else if (kind === 'pageWanted' && catalogue.nodes) showWantedPage(tabs());
      else if (kind === 'pageOpened') setPage(catalogue.page);
    }),
  );
  onSettled(() => {
    if (catalogue.nodes) showNodes();
    else requestCatalogue();
  });

  return { ...pagePath, tabs, page, open };
};
