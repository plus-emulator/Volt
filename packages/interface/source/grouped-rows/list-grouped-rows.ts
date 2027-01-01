export interface GroupSizes {
  readonly groupWidth: number;
  readonly sideEdges: number;
  readonly cell: number;
  readonly cellGap: number;
  readonly groupGap: number;
  readonly heading: number;
  readonly groupEnd: number;
  readonly onlyRowEnd: number;
}

export interface GroupReader<Group, Entry> {
  readonly idOf: (group: Group) => number;
  readonly entriesOf: (group: Group) => readonly Entry[];
}

interface RowPlace {
  readonly isLater: boolean;
  readonly isFirst: boolean;
  readonly isLast: boolean;
}

interface GroupedRow<Group, Entry> extends RowPlace {
  readonly key: string;
  readonly group: Group;
  readonly entries: readonly Entry[];
}

export const countColumns = (width: number, { cell, cellGap, groupWidth, sideEdges }: GroupSizes): number =>
  Math.max(1, Math.floor((Math.min(width, groupWidth) - sideEdges + cellGap) / (cell + cellGap)));

export const listGroupedRows = <Group, Entry>(
  groups: readonly Group[],
  columnCount: number,
  { entriesOf, idOf }: GroupReader<Group, Entry>,
): readonly GroupedRow<Group, Entry>[] =>
  groups.flatMap((group, position) => {
    const entries = entriesOf(group);
    const rowCount = Math.max(1, Math.ceil(entries.length / columnCount));
    return Array.from({ length: rowCount }, (_row, row) => ({
      key: `${idOf(group)}:${row}`,
      group,
      entries: entries.slice(row * columnCount, (row + 1) * columnCount),
      isLater: position > 0 && row === 0,
      isFirst: row === 0,
      isLast: row === rowCount - 1,
    }));
  });

const measureRowEnd = ({ isFirst, isLast }: RowPlace, { cellGap, groupEnd, onlyRowEnd }: GroupSizes): number => {
  if (!isLast) return cellGap;
  return isFirst ? onlyRowEnd : groupEnd;
};

export const measureGroupedRow = (row: RowPlace, sizes: GroupSizes): number =>
  (row.isLater ? sizes.groupGap : 0) + (row.isFirst ? sizes.heading : 0) + sizes.cell + measureRowEnd(row, sizes);
