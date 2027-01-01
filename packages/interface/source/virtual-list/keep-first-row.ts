import { createEffect, untrack } from 'solid-js';
import type { ListLayout } from './list-layout.ts';
import type { VirtualListProps } from './virtual-list.tsx';

export const keepFirstRow = (
  props: Pick<VirtualListProps, 'firstPosition'>,
  { findFirstRow, findPosition, findTop, keyOf, rowTops, viewport }: ListLayout,
): ((top: number) => void) => {
  const start = untrack(() => props.firstPosition ?? 0);
  let firstRow = { position: start, key: keyOf(start), top: 0, offset: 0 };
  createEffect(rowTops, () => {
    const top = findTop(findPosition(firstRow.key) ?? firstRow.position) + firstRow.offset;
    if (top !== firstRow.top) viewport()?.scrollTo(0, top);
  });
  return (top) => {
    const position = findFirstRow(top);
    firstRow = { position, key: keyOf(position), top, offset: top - findTop(position) };
  };
};
