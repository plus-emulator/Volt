import type { PrizeLevel, RecyclerPrize } from '@volt/world';

export interface PrizeRow {
  readonly key: string;
  readonly level: PrizeLevel;
  readonly prizes: readonly RecyclerPrize[];
  readonly isLater: boolean;
  readonly isFirst: boolean;
  readonly isLast: boolean;
}

const CELL_SIZE = matchMedia('(pointer: coarse)').matches ? 44 : 38;
const LEVEL_WIDTH = 348;
const LEVEL_EDGES = 18;
const LEVEL_GAP = 11;
const HEADING_HEIGHT = 33;
const LEVEL_END = 7;

export const countColumns = (width: number): number =>
  Math.max(1, Math.floor((Math.min(width, LEVEL_WIDTH) - LEVEL_EDGES) / CELL_SIZE));

export const listPrizeRows = (levels: readonly PrizeLevel[], columnCount: number): readonly PrizeRow[] =>
  levels.flatMap((level, position) => {
    const rowCount = Math.max(1, Math.ceil(level.prizes.length / columnCount));
    return Array.from({ length: rowCount }, (_row, row) => ({
      key: `${level.level}:${row}`,
      level,
      prizes: level.prizes.slice(row * columnCount, (row + 1) * columnCount),
      isLater: position > 0 && row === 0,
      isFirst: row === 0,
      isLast: row === rowCount - 1,
    }));
  });

export const measurePrizeRow = ({ isFirst, isLast, isLater }: PrizeRow): number =>
  (isLater ? LEVEL_GAP : 0) + (isFirst ? HEADING_HEIGHT : 0) + CELL_SIZE + (isLast ? LEVEL_END : 0);
