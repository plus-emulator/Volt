import type { Habbicon } from '@volt/world';
import type { HabbiconGroup } from './create-habbicon-book.ts';

export interface TrayRow {
  readonly key: string;
  readonly title: string;
  readonly habbicons: readonly Habbicon[];
  readonly isLater: boolean;
  readonly isFirst: boolean;
  readonly isLast: boolean;
}

const GROUP_WIDTH = 506;
const SIDE_PADDING = 10;
const TILE_SIZE = 50;
const TILE_GAP = 4;
const GROUP_GAP = 6;
const TITLE_HEIGHT = 30;
const GROUP_END = 9;

export const countColumns = (width: number): number =>
  Math.max(1, Math.floor((Math.min(width, GROUP_WIDTH) - 2 * SIDE_PADDING + TILE_GAP) / (TILE_SIZE + TILE_GAP)));

export const listTrayRows = (groups: readonly HabbiconGroup[], columnCount: number): readonly TrayRow[] =>
  groups.flatMap(({ habbicons, id, title }, position) => {
    const rowCount = Math.ceil(habbicons.length / columnCount);
    return Array.from({ length: rowCount }, (_row, row) => ({
      key: `${id}:${row}`,
      title,
      habbicons: habbicons.slice(row * columnCount, (row + 1) * columnCount),
      isLater: position > 0 && row === 0,
      isFirst: row === 0,
      isLast: row === rowCount - 1,
    }));
  });

export const measureTrayRow = ({ isFirst, isLast, isLater }: TrayRow): number =>
  (isLater ? GROUP_GAP : 0) + (isFirst ? TITLE_HEIGHT : 0) + TILE_SIZE + (isLast ? GROUP_END : TILE_GAP);
