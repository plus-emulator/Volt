import type { Layer } from './layers.ts';
import type { PictureToPaint } from './picture-content.ts';
import type { ShownPoints } from './picture-color.ts';

type Glyph = readonly [start: number, width: number];

const GLYPHS: ReadonlyMap<string, Glyph> = new Map([
  ['0', [0, 7]],
  ['1', [8, 4]],
  ['2', [13, 7]],
  ['3', [21, 7]],
  ['4', [29, 7]],
  ['5', [37, 7]],
  ['6', [45, 7]],
  ['7', [53, 7]],
  ['8', [61, 7]],
  ['9', [69, 7]],
  ['/', [77, 12]],
  ['…', [90, 8]],
]);
const GLYPH_OVERLAP = 1;

const listGlyphs = (text: string): readonly Glyph[] =>
  text
    .split('')
    .map((letter) => GLYPHS.get(letter))
    .filter((glyph) => glyph !== undefined);

const measureGlyphs = (glyphs: readonly Glyph[]): number =>
  glyphs.reduce((sum, [, width]) => sum + width - GLYPH_OVERLAP, GLYPH_OVERLAP);

const listTexts = ({ current, highest }: ShownPoints): readonly string[] => {
  const value = String(current);
  const shortened = value
    .split('')
    .map((digit, position) => `${value.slice(0, position)}${digit}…`)
    .toReversed();
  return [`${value}/${highest}`, value, ...shortened, '…'];
};

export const paintPoints = (
  numbers: Layer | undefined,
  { amount: { points }, shelf }: PictureToPaint,
  widest: number,
): Layer | undefined => {
  if (!(numbers && points)) return undefined;
  const text = listTexts(points).find((offered) => measureGlyphs(listGlyphs(offered)) <= widest);
  if (text === undefined) return undefined;
  const glyphs = listGlyphs(text);
  return shelf.keep('points', text, {
    size: { width: measureGlyphs(glyphs), height: numbers.height },
    paint: (context) => {
      let x = 0;
      for (const [start, width] of glyphs) {
        context.drawImage(numbers, start, 0, width, numbers.height, x, 0, width, numbers.height);
        x += width - GLYPH_OVERLAP;
      }
    },
  });
};
