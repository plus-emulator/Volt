import type { ShownPicture } from '@volt/world';
import { type Blending, drawBlended, type Layer } from './layers.ts';
import { findPictureColor, TEAM_COLOR } from './picture-color.ts';
import type { PaintedContent, PictureToPaint } from './picture-content.ts';

interface NumberDesign {
  readonly height: number;
  readonly digitWidth: number;
  readonly oneWidth: number;
  readonly gap: number;
  readonly layers: readonly (readonly [name: string, blending: Blending])[];
}

const DARKENING: readonly [string, Blending] = ['darkening', 'multiply'];
const LIGHTING: readonly [string, Blending] = ['lighting', 'lighter'];
const FREEZE: NumberDesign = { height: 21, digitWidth: 16, oneWidth: 13, gap: -4, layers: [] };
const DESIGNS: ReadonlyMap<string, NumberDesign> = new Map([
  ['blocky', { height: 22, digitWidth: 13, oneWidth: 9, gap: 3, layers: [DARKENING, LIGHTING] }],
  [
    'shalimar',
    {
      height: 23,
      digitWidth: 17,
      oneWidth: 17,
      gap: 3,
      layers: [['number_lines', 'source-over'], DARKENING, LIGHTING],
    },
  ],
]);
const DIGITS = '0123456789-';
const FREEZE_COLORS = ['#df291e', '#36b24a', '#3b7de3', '#ffd83d', '#d8d8d8'];
const FREEZE_ROW_HEIGHT = 22;
const FREEZE_GREEN = 1;
const FREEZE_WHITE = 4;

const nameDesign = ({ picture }: ShownPicture): string => {
  const name = picture.options.get('design') ?? '';
  return DESIGNS.has(name) ? name : 'freeze_style';
};

const findDesign = (shown: ShownPicture): NumberDesign => DESIGNS.get(nameDesign(shown)) ?? FREEZE;

export const hasFreezeStyle = (shown: ShownPicture): boolean => findDesign(shown) === FREEZE;

export const listNumberArt = (shown: ShownPicture): readonly string[] =>
  ['numbers', ...findDesign(shown).layers.map(([name]) => name)].map((name) => `number_${nameDesign(shown)}_${name}`);

const findFreezeRow = ({ amount, shown }: PictureToPaint): number => {
  const row = FREEZE_COLORS.indexOf(findPictureColor(shown, amount).toLowerCase());
  if (row >= 0) return row * FREEZE_ROW_HEIGHT;
  return (shown.picture.color === TEAM_COLOR ? FREEZE_WHITE : FREEZE_GREEN) * FREEZE_ROW_HEIGHT;
};

const paintSheet = (numbers: Layer, { amount, art, shelf, shown }: PictureToPaint): Layer =>
  shelf.repaint('sheet', numbers, (context) => {
    context.drawImage(shelf.tint('numbers', numbers, findPictureColor(shown, amount)), 0, 0);
    for (const [name, blending] of findDesign(shown).layers) {
      const layer = art.get(`number_${nameDesign(shown)}_${name}`);
      if (layer) drawBlended(context, blending, () => context.drawImage(layer, 0, 0));
    }
  });

const placeDigits = (text: string, { digitWidth, gap, oneWidth }: NumberDesign) => {
  let x = 0;
  return text.split('').map((digit) => {
    const position = DIGITS.indexOf(digit);
    const width = digit === '1' ? oneWidth : digitWidth;
    const from = position * (digitWidth + 1) - (position > 1 ? digitWidth - oneWidth : 0);
    const placed = { from, width, x };
    x += width + gap;
    return placed;
  });
};

export const paintNumber = (toPaint: PictureToPaint): PaintedContent => {
  const { art, shelf, shown } = toPaint;
  const design = findDesign(shown);
  const numbers = art.get(`number_${nameDesign(shown)}_numbers`);
  const digits = placeDigits(String(shown.value), design);
  const last = digits.at(-1);
  const size = { width: last ? last.x + last.width : 0, height: design.height };
  const layer = shelf.repaint('number', size, (context) => {
    if (!numbers) return;
    const sheet = design === FREEZE ? numbers : paintSheet(numbers, toPaint);
    const top = design === FREEZE ? findFreezeRow(toPaint) : 0;
    for (const { from, width, x } of digits) {
      context.drawImage(sheet, from, top, width, design.height, x, 0, width, design.height);
    }
  });
  return { layer };
};
