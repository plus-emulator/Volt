import { readObject, readObjects } from './read-json.ts';

export const PIXELS_PER_EM = 9;
const STEP_COUNT_BYTE = 12;
const EM_SIZE_BYTE = 24;
const ORIGIN_X_BYTE = 36;
const ORIGIN_Y_BYTE = 40;
const LEFT_ZONE_BYTE = 60;
const STEPS_BYTE = 80;
const STEP_BYTES = 20;
const MOVE_STEP = 0;

type Point = readonly [x: number, y: number];

export interface PixelGlyph {
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
  readonly top: number;
  readonly isPulledAtStart: boolean;
  readonly hasPixel: (column: number, row: number) => boolean;
}

const readContours = (outline: Buffer): readonly Point[][] => {
  const scale = PIXELS_PER_EM / outline.readFloatLE(EM_SIZE_BYTE);
  const originX = outline.readFloatLE(ORIGIN_X_BYTE);
  const originY = outline.readFloatLE(ORIGIN_Y_BYTE);
  const contours: Point[][] = [];
  for (let step = 0; step < outline.readUInt32LE(STEP_COUNT_BYTE); step += 1) {
    const start = STEPS_BYTE + step * STEP_BYTES;
    if (outline.readUInt32LE(start) === MOVE_STEP) contours.push([]);
    contours
      .at(-1)
      ?.push([(outline.readFloatLE(start + 4) - originX) * scale, (outline.readFloatLE(start + 8) - originY) * scale]);
  }
  return contours;
};

const countWinding = (contour: readonly Point[], x: number, y: number): number => {
  let winding = 0;
  for (const [position, [startX, startY]] of contour.entries()) {
    const [endX, endY] = contour[position + 1] ?? contour[0] ?? [startX, startY];
    const isCrossing = startY <= y !== endY <= y;
    if (isCrossing && x < ((endX - startX) * (y - startY)) / (endY - startY) + startX) {
      winding += endY > startY ? 1 : -1;
    }
  }
  return winding;
};

const readGlyph = (outline: Buffer): PixelGlyph => {
  const contours = readContours(outline);
  const columns = contours.flat().map(([x]) => x);
  const rows = contours.flat().map(([, y]) => y);
  const leftZone = outline.readFloatLE(LEFT_ZONE_BYTE) * PIXELS_PER_EM;
  return {
    left: Math.floor(Math.min(...columns)),
    right: Math.ceil(Math.max(...columns)),
    bottom: Math.floor(Math.min(...rows)),
    top: Math.ceil(Math.max(...rows)),
    isPulledAtStart: leftZone - Math.floor(leftZone) >= 0.5,
    hasPixel: (column, row) =>
      contours.reduce((winding, contour) => winding + countWinding(contour, column + 0.5, row + 0.5), 0) !== 0,
  };
};

export const readPixelGlyphs = (font: Buffer): ReadonlyMap<number, PixelGlyph> => {
  const content: unknown = JSON.parse(font.toString('utf8'));
  const { glyphs } = readObject(readObject(content)['nativeProfile']);
  return new Map(
    readObjects(glyphs)
      .map(({ codepoint, imp1Base64 }) => [Number(codepoint), Buffer.from(String(imp1Base64), 'base64')] as const)
      .filter(([, outline]) => outline.readUInt32LE(STEP_COUNT_BYTE) > 0)
      .map(([character, outline]) => [character, readGlyph(outline)]),
  );
};
