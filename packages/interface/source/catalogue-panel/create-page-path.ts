import type { CataloguePage } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { type CataloguePath, reachPage } from './catalogue-path.ts';

export interface PagePath {
  readonly path: Accessor<CataloguePath>;
  readonly isFolded: Accessor<boolean>;
  readonly enter: (path: CataloguePath, chosenOfferId?: number) => void;
  readonly follow: (path: CataloguePath, chosenOfferId?: number) => void;
  readonly fold: (path: CataloguePath) => void;
}

export const createPagePath = (
  page: Accessor<CataloguePage | undefined>,
  openPage: CatalogueControls['openPage'],
): PagePath => {
  const [path, setPath] = createSignal<CataloguePath>([]);
  const [isFolded, setIsFolded] = createSignal(false);
  let hasOpenedPage = false;
  const enter = (newPath: CataloguePath, chosenOfferId?: number): void => {
    const pageId = newPath.at(-1)?.pageId ?? 0;
    setPath(newPath);
    setIsFolded(false);
    const isShown = hasOpenedPage && pageId === page()?.id && chosenOfferId === undefined;
    if (pageId <= 0 || isShown) return;
    hasOpenedPage = true;
    openPage(pageId, chosenOfferId);
  };
  return {
    path,
    isFolded,
    enter,
    follow: (wantedPath, chosenOfferId) => enter(reachPage(wantedPath), chosenOfferId),
    fold: (folderPath) => {
      enter(folderPath);
      setIsFolded(true);
    },
  };
};
