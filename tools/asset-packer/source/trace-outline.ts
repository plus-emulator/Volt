import type { Picture } from './read-png.ts';

const ALPHA_SHIFT = 24;

type Corner = readonly [column: number, row: number];

const traceRow = ({ pixels, width }: Picture, row: number): readonly [left: number, right: number] => {
  const visibleColumns = [...pixels.subarray(row * width, (row + 1) * width).entries()]
    .filter(([, color]) => color >>> ALPHA_SHIFT > 0)
    .map(([column]) => column);
  return [visibleColumns[0] ?? 0, (visibleColumns.at(-1) ?? -1) + 1];
};

export const traceOutline = (picture: Picture): readonly Corner[] => {
  const rows = Array.from({ length: picture.height }, (_row, row) => traceRow(picture, row));
  const rightCorners = rows.flatMap(([, right], row): readonly Corner[] => [
    [right, row],
    [right, row + 1],
  ]);
  const leftCorners = rows.flatMap(([left], row): readonly Corner[] => [
    [left, row],
    [left, row + 1],
  ]);
  const corners = [...rightCorners, ...leftCorners.toReversed()];
  return corners.filter(
    ([column], position) => column !== corners[position - 1]?.[0] || column !== corners[position + 1]?.[0],
  );
};
