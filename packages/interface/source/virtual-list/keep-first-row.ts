import { createEffect } from 'solid-js';
import type { ListLayout } from './follow-place.ts';

export const keepFirstRow = ({
  findFirstRow,
  findPosition,
  findTop,
  keyOf,
  rowTops,
  viewport,
}: ListLayout): ((top: number) => void) => {
  let firstRow = { position: 0, key: keyOf(0), top: 0, offset: 0 };
  createEffect(rowTops, () => {
    const top = findTop(findPosition(firstRow.key) ?? firstRow.position) + firstRow.offset;
    if (top !== firstRow.top) viewport()?.scrollTo(0, top);
  });
  return (top) => {
    const position = findFirstRow(top);
    firstRow = { position, key: keyOf(position), top, offset: top - findTop(position) };
  };
};
