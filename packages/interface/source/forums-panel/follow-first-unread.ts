import type { OpenThread } from '@volt/world';
import { createEffect, untrack } from 'solid-js';

const findStart = ({ firstUnreadPosition, page, thread }: OpenThread, isFirstPage: boolean): number => {
  const start = isFirstPage ? Math.min(firstUnreadPosition, thread.messageCount - 1) : firstUnreadPosition;
  return Math.max(0, page?.messages.findIndex(({ position }) => position === start) ?? 0);
};

export const followFirstUnread = (open: () => OpenThread) => {
  let list: HTMLElement | undefined;
  let isFirstPage = true;
  createEffect(
    () => `${open().page?.pageNumber}/${open().thread.messageCount}`,
    () => {
      const row = list?.children[findStart(untrack(open), isFirstPage)];
      isFirstPage = false;
      if (list) list.scrollTop = row instanceof HTMLElement ? row.offsetTop : 0;
    },
  );
  return (element: HTMLElement): void => {
    list = element;
  };
};
