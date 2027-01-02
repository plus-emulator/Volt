import { type Accessor, createMemo } from 'solid-js';
import type { VirtualListProps } from './virtual-list.tsx';

type ListedRows = Pick<VirtualListProps, 'count' | 'likelyRowHeight' | 'spaceAfter'>;

interface RowSources {
  readonly keyOf: (position: number) => unknown;
  readonly rowHeights: Accessor<ReadonlyMap<unknown, number>>;
  readonly viewport: Accessor<HTMLElement | undefined>;
  readonly viewportHeight: Accessor<number>;
}

interface RememberedRow {
  readonly position: number;
  readonly key: unknown;
}

export interface ListLayout extends Omit<RowSources, 'rowHeights'> {
  readonly findPosition: (row: RememberedRow) => number;
  readonly findTop: (position: number) => number;
  readonly findEnd: () => number;
  readonly rowTops: Accessor<readonly number[]>;
  readonly findFirstRow: (top: number) => number;
  readonly findRowsInView: (top: number) => readonly number[];
}

const listPositions = (from: number, to: number): readonly number[] =>
  Array.from({ length: to - from }, (_position, place) => from + place);

const stackRows = (
  { count, likelyRowHeight }: ListedRows,
  rowHeights: ReadonlyMap<unknown, number>,
  keyOf: (position: number) => unknown,
): readonly number[] => {
  const findLikelyHeight = typeof likelyRowHeight === 'function' ? likelyRowHeight : () => likelyRowHeight;
  let bottom = 0;
  return Array.from({ length: count + 1 }, (_top, position) => {
    const top = bottom;
    bottom += rowHeights.get(keyOf(position)) ?? findLikelyHeight(position);
    return top;
  });
};

const findRowAt = (rowTops: readonly number[], count: number, top: number): number =>
  Math.max(
    0,
    rowTops.findLastIndex((rowTop, row) => row < count && rowTop <= top),
  );

export const layOutRows = (rows: ListedRows, { rowHeights, ...sources }: RowSources): ListLayout => {
  const { keyOf, viewportHeight } = sources;
  const rowTops = createMemo(() => stackRows(rows, rowHeights(), keyOf));
  const findTop = (position: number): number => rowTops()[position] ?? 0;
  const findFirstRow = (top: number): number => findRowAt(rowTops(), rows.count, top);
  return {
    ...sources,
    rowTops,
    findTop,
    findFirstRow,
    findEnd: () => findTop(rows.count) + (rows.spaceAfter ?? 0),
    findPosition: ({ key, position }) =>
      keyOf(position) === key
        ? position
        : (listPositions(0, rows.count).find((other) => keyOf(other) === key) ?? position),
    findRowsInView: (top) => {
      const end = rowTops().findIndex((rowTop) => rowTop >= top + viewportHeight());
      return listPositions(findFirstRow(top), end === -1 ? rows.count : end);
    },
  };
};
