import type { CatalogueNode, CataloguePage } from '@volt/world';
import { type Accessor, createSignal, onCleanup, onSettled } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { type CataloguePath, findPath, listVisibleChildren } from './catalogue-path.ts';

interface CatalogueVisit {
  readonly tabs: Accessor<readonly CatalogueNode[]>;
  readonly page: Accessor<CataloguePage | undefined>;
  readonly path: Accessor<CataloguePath>;
  readonly follow: (path: CataloguePath) => void;
  readonly collapse: (path: CataloguePath) => void;
  readonly open: (isWanted: (node: CatalogueNode) => boolean) => void;
}

export const followCatalogue = ({ catalogue, openPage, requestCatalogue }: CatalogueControls): CatalogueVisit => {
  const [tabs, setTabs] = createSignal<readonly CatalogueNode[]>([]);
  const [page, setPage] = createSignal(catalogue.page);
  const [path, setPath] = createSignal<CataloguePath>([]);

  const follow = (newPath: CataloguePath): void => {
    const pageId = newPath.at(-1)?.pageId ?? 0;
    setPath(newPath);
    if (pageId > 0) openPage(pageId);
  };
  const open = (isWanted: (node: CatalogueNode) => boolean): void => {
    const wantedPath = findPath(catalogue.nodes ?? [], isWanted);
    if (wantedPath) follow(wantedPath);
  };
  const showNodes = (): void => {
    const shownTabs = listVisibleChildren(catalogue.nodes ?? []);
    const shownPath = findPath(shownTabs, ({ pageId }) => pageId === catalogue.page?.id);
    setTabs(shownTabs);
    follow(shownPath ?? shownTabs.slice(0, 1));
  };

  onCleanup(
    catalogue.subscribe(({ kind }) => {
      if (kind === 'listed') showNodes();
      else if (kind === 'pageOpened') setPage(catalogue.page);
    }),
  );
  onSettled(() => {
    if (catalogue.nodes) showNodes();
    else requestCatalogue();
  });

  return { tabs, page, path, follow, collapse: setPath, open };
};
