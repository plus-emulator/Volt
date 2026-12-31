import type { Accessor } from 'solid-js';
import { createSearching } from '../searching-icon/create-searching.ts';

interface PageTurning {
  readonly isSearching: Accessor<boolean>;
  readonly turn: (pageNumber: number) => void;
}

const SHORTEST_PAUSE_MILLISECONDS = 280;
const SAME_PAGE_PAUSE_MILLISECONDS = 2000;

export const createPageTurning = (reply: Accessor<unknown>, requestPage: (pageNumber: number) => void): PageTurning => {
  const { isSearching, start } = createSearching(reply);
  let requestedPage: number | undefined;
  let requestedAt = Number.NEGATIVE_INFINITY;

  const turn = (pageNumber: number): void => {
    const now = performance.now();
    const isAwaited = pageNumber === requestedPage && isSearching();
    if (now - requestedAt < (isAwaited ? SAME_PAGE_PAUSE_MILLISECONDS : SHORTEST_PAUSE_MILLISECONDS)) return;
    requestedPage = pageNumber;
    requestedAt = now;
    start();
    requestPage(pageNumber);
  };

  return { isSearching, turn };
};
