import type { CatalogueNode, CataloguePage } from '@volt/world';
import { type Accessor, createSignal, onCleanup, onSettled } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { type CataloguePath, findPath, listVisibleChildren } from './catalogue-path.ts';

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

  const follow = (newPath: CataloguePath, chosenOfferId?: number): void => {
    const pageId = newPath.at(-1)?.pageId ?? 0;
    setPath(newPath);
    if (pageId > 0) openPage(pageId, chosenOfferId);
  };
  const open = (isWanted: (node: CatalogueNode) => boolean, chosenOfferId?: number): void => {
    const wantedPath = findPath(catalogue.nodes ?? [], isWanted);
    if (wantedPath) follow(wantedPath, chosenOfferId);
  };
  const findWantedPath = (): CataloguePath | undefined => {
    const pageLink = catalogue.takeWantedPageLink();
    return pageLink === '' ? undefined : findPath(catalogue.nodes ?? [], ({ link }) => link === pageLink);
  };
  const showNodes = (): void => {
    const shownTabs = listVisibleChildren(catalogue.nodes ?? []);
    const shownPath = findPath(shownTabs, ({ pageId }) => pageId === catalogue.page?.id);
    setTabs(shownTabs);
    follow(findWantedPath() ?? shownPath ?? shownTabs.slice(0, 1));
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
