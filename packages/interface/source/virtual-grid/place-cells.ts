import { type Accessor, createMemo } from 'solid-js';

export interface GridCells {
  readonly entries: readonly unknown[];
  readonly cellWidth?: number;
  readonly cellHeight: number;
  readonly cellGap?: number;
}

interface GridSize {
  readonly width: number;
  readonly height: number;
}

interface PlacedCells {
  readonly columnCount: Accessor<number>;
  readonly rowCount: Accessor<number>;
  readonly entriesInView: Accessor<readonly number[]>;
  readonly describeArea: (position: number) => string;
}

export const placeCells = (cells: GridCells, size: Accessor<GridSize>, scrollTop: Accessor<number>): PlacedCells => {
  const entryCount = createMemo(() => cells.entries.length);
  const columnCount = () =>
    cells.cellWidth ? Math.max(1, Math.floor((size().width + (cells.cellGap ?? 0)) / cells.cellWidth)) : 1;
  const rowCount = () => Math.ceil(entryCount() / columnCount());
  const shownRowCount = () => Math.ceil(size().height / cells.cellHeight) + 2;
  const firstRow = () =>
    Math.max(0, Math.min(Math.floor(scrollTop() / cells.cellHeight) - 1, rowCount() - shownRowCount()));
  const firstEntry = createMemo(() => firstRow() * columnCount());
  const shownEntryCount = createMemo(() => Math.min(entryCount() - firstEntry(), shownRowCount() * columnCount()));
  return {
    columnCount,
    rowCount,
    entriesInView: createMemo(() =>
      Array.from({ length: shownEntryCount() }, (_position, place) => firstEntry() + place),
    ),
    describeArea: (position) => `${Math.floor(position / columnCount()) + 1} / ${(position % columnCount()) + 1}`,
  };
};
