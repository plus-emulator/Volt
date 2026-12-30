import type { CatalogueNode, CataloguePage } from '@volt/world';
import { type Accessor, createSignal, onCleanup, onSettled } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { type CataloguePath, findPath, listVisibleChildren, reachPage } from './catalogue-path.ts';

const OFFER_LINK = /^offerId\/(\d+)$/;

interface CatalogueVisit {
  readonly tabs: Accessor<readonly CatalogueNode[]>;
  readonly page: Accessor<CataloguePage | undefined>;
  readonly path: Accessor<CataloguePath>;
  readonly follow: (path: CataloguePath, chosenOfferId?: number) => void;
  readonly collapse: (path: CataloguePath) => void;
  readonly open: (isWanted: (node: CatalogueNode) => boolean, chosenOfferId?: number) => void;
}

export const followCatalogue = ({ catalogue, openPage, requestCatalogue }: CatalogueControls): CatalogueVisit => {
  const [tabs, setTabs] = createSignal<readonly CatalogueNode[]>([]);
  const [page, setPage] = createSignal(catalogue.page);
  const [path, setPath] = createSignal<CataloguePath>([]);
  let hasOpenedPage = false;

  const follow = (wantedPath: CataloguePath, chosenOfferId?: number): void => {
    const newPath = reachPage(wantedPath);
    const pageId = newPath.at(-1)?.pageId ?? 0;
    setPath(newPath);
    const isShown = hasOpenedPage && pageId === page()?.id && chosenOfferId === undefined;
    if (pageId <= 0 || isShown) return;
    hasOpenedPage = true;
    openPage(pageId, chosenOfferId);
  };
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
  const showNodes = (): void => {
    const shownTabs = listVisibleChildren(catalogue.nodes ?? []);
    const shownPath = findPath(shownTabs, ({ pageId }) => pageId === catalogue.page?.id);
    setTabs(shownTabs);
    const shownPage = shownPath ?? shownTabs.slice(0, 1);
    const wantedLink = catalogue.takeWantedPageLink();
    if (wantedLink === '') follow(shownPage);
    else openLink(wantedLink, shownPage);
  };

  onCleanup(
    catalogue.subscribe(({ kind }) => {
      if (kind === 'listed' || (kind === 'pageWanted' && catalogue.nodes)) showNodes();
      else if (kind === 'pageOpened') setPage(catalogue.page);
    }),
  );
  onSettled(() => {
    if (catalogue.nodes) showNodes();
    else requestCatalogue();
  });

  return { tabs, page, path, follow, collapse: setPath, open };
};
