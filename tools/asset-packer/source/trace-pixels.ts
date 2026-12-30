import type { PixelGlyph } from './read-pixel-glyphs.ts';

export type Shape = readonly (readonly [x: number, y: number])[];

interface Box {
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
  top: number;
}

type Span = Pick<Box, 'left' | 'right'>;

const listEdgeColumns = ({ left, right }: PixelGlyph): readonly number[] =>
  Array.from({ length: right - left + 2 }, (_column, position) => left - 1 + position);

const listInkSpans = (glyph: PixelGlyph, row: number): readonly Span[] => {
  const columns = listEdgeColumns(glyph);
  const starts = columns.filter((column) => glyph.hasPixel(column, row) && !glyph.hasPixel(column - 1, row));
  const ends = columns.filter((column) => !glyph.hasPixel(column, row) && glyph.hasPixel(column - 1, row));
  return starts.map((left, position) => ({ left, right: ends[position] ?? left }));
};

const listSideSpans = (glyph: PixelGlyph, row: number, softness: number): readonly Span[] =>
  listEdgeColumns(glyph)
    .filter((column) => !glyph.hasPixel(column, row))
    .flatMap((column): readonly Span[] => {
      if (glyph.hasPixel(column - 1, row)) return [{ left: column, right: column + softness }];
      return glyph.hasPixel(column + 1, row) ? [{ left: column + 1 - softness, right: column + 1 }] : [];
    });

const listRoofs = (glyph: PixelGlyph, row: number, softness: number): readonly Shape[] =>
  listEdgeColumns(glyph)
    .filter((column) => [column - 1, column, column + 1].every((nearColumn) => !glyph.hasPixel(nearColumn, row)))
    .flatMap((column): readonly Shape[] => {
      const start = [column, row] as const;
      const end = [column + 1, row] as const;
      if (glyph.hasPixel(column, row - 1)) return [[start, [column + 0.5, row + 2 * softness], end]];
      if (!glyph.hasPixel(column, row + 1)) return [];
      return [
        [
          [column + 1, row + 1],
          [column + 0.5, row + 1 - 2 * softness],
          [column, row + 1],
        ],
      ];
    });

const stackSpans = (rows: ReadonlyMap<number, readonly Span[]>): readonly Box[] => {
  const boxes: Box[] = [];
  for (const [row, spans] of rows) {
    for (const { left, right } of spans) {
      const below = boxes.find((box) => box.top === row && box.left === left && box.right === right);
      if (below) below.top += 1;
      else boxes.push({ left, right, bottom: row, top: row + 1 });
    }
  }
  return boxes;
};

export const tracePixels = (glyph: PixelGlyph, softness: number): readonly Shape[] => {
  const rows = Array.from({ length: glyph.top - glyph.bottom + 2 }, (_row, position) => glyph.bottom - 1 + position);
  const listSpans = (row: number): readonly Span[] => [
    ...listInkSpans(glyph, row),
    ...(softness > 0 ? listSideSpans(glyph, row, softness) : []),
  ];
  const boxes = stackSpans(new Map(rows.map((row) => [row, listSpans(row)])));
  return [
    ...boxes.map(
      ({ bottom, left, right, top }): Shape => [
        [left, bottom],
        [left, top],
        [right, top],
        [right, bottom],
      ],
    ),
    ...(softness > 0 ? rows.flatMap((row) => listRoofs(glyph, row, softness)) : []),
  ];
};
