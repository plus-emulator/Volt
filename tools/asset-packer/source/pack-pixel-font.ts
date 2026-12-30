import { encodeOutline } from './encode-outline.ts';
import { getTable, readFontTables, readGlyphNumbers, readOutlines } from './font-tables.ts';
import { readPixelGlyphs } from './read-pixel-glyphs.ts';
import { tracePixels } from './trace-pixels.ts';
import { writeStartPull } from './write-start-pull.ts';
import { writeWoff } from './write-woff.ts';

const PIXELS_PER_EM = 9;
const METRICS_BYTES = 4;
const KEPT_TABLES = ['OS/2', 'cmap', 'hhea', 'name', 'post'];

export interface PixelFontSource {
  readonly font: Buffer;
  readonly drawnGlyphs: Buffer;
}

const joinOutlines = (outlines: readonly Buffer[]): { readonly glyf: Buffer; readonly loca: Buffer } => {
  const loca = Buffer.alloc((outlines.length + 1) * 4);
  let end = 0;
  for (const [glyph, { length }] of outlines.entries()) loca.writeUInt32BE((end += length), (glyph + 1) * 4);
  return { glyf: Buffer.concat(outlines), loca };
};

const widenBounds = (head: Buffer, unitsPerPixel: number): void => {
  for (const byte of [36, 38]) head.writeInt16BE(head.readInt16BE(byte) - unitsPerPixel, byte);
  for (const byte of [40, 42]) head.writeInt16BE(head.readInt16BE(byte) + unitsPerPixel, byte);
};

export const packPixelFont = ({ drawnGlyphs, font }: PixelFontSource, softness: number): Buffer => {
  const tables = readFontTables(font);
  const glyphNumbers = readGlyphNumbers(tables);
  const outlines = [...readOutlines(tables)];
  const [head, hmtx, maxp] = ['head', 'hmtx', 'maxp'].map((name) => Buffer.from(getTable(tables, name)));
  if (!head || !hmtx || !maxp) throw new Error('The font is not complete');
  const unitsPerPixel = head.readUInt16BE(18) / PIXELS_PER_EM;
  const pulledGlyphs: number[] = [];
  for (const [character, glyph] of readPixelGlyphs(drawnGlyphs)) {
    const glyphNumber = glyphNumbers.get(character);
    if (glyphNumber === undefined) continue;
    const { bytes, left, pointCount, shapeCount } = encodeOutline(tracePixels(glyph, softness), unitsPerPixel);
    outlines[glyphNumber] = bytes;
    const metrics = glyphNumber * METRICS_BYTES;
    hmtx.writeUInt16BE(Math.ceil(hmtx.readUInt16BE(metrics) / unitsPerPixel) * unitsPerPixel, metrics);
    hmtx.writeInt16BE(left, metrics + 2);
    maxp.writeUInt16BE(Math.max(maxp.readUInt16BE(6), pointCount), 6);
    maxp.writeUInt16BE(Math.max(maxp.readUInt16BE(8), shapeCount), 8);
    if (glyph.isPulledAtStart) pulledGlyphs.push(glyphNumber);
  }
  widenBounds(head, unitsPerPixel);
  head.writeUInt16BE(1, 50);
  const { glyf, loca } = joinOutlines(outlines);
  return writeWoff(
    new Map([
      ...KEPT_TABLES.map((name) => [name, getTable(tables, name)] as const),
      ['GPOS', writeStartPull({ distance: unitsPerPixel, glyphCount: outlines.length, pulledGlyphs })],
      ['glyf', glyf],
      ['head', head],
      ['hmtx', hmtx],
      ['loca', loca],
      ['maxp', maxp],
    ]),
  );
};
