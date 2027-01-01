import { FISH_SHAPES } from './fish-shapes.ts';
import type { FishPattern, FishShape } from './generated/messages.ts';
import { openCanvas } from './picture-canvas.ts';

export interface FishDrawing {
  readonly shape: FishShape;
  readonly pattern: FishPattern;
  readonly colors: string;
}

type Paints = Readonly<Record<string, readonly string[]>>;

const DEFAULT_COLORS = ['#8a96a3', '#5d6874', '#dfe5ea'];
const HEX_COLOR = /^#(?:[\da-f]{3}){1,2}$/i;
const FISH_PIXEL = /[a-z]/g;
const SKIN = 'hbs';
const LIT_SKIN = 'h';
const MARKS_START = 0.24;
const MARKS_END = 0.74;

const lighten = (strength: number): string => `rgb(255 255 255 / ${strength})`;
const darken = (strength: number): string => `rgb(0 0 0 / ${strength})`;

const readColors = (colors: string): readonly string[] => {
  const written = colors.split(',').map((color) => color.trim());
  return DEFAULT_COLORS.map((fallback, index) => {
    const color = written[index] ?? '';
    return HEX_COLOR.test(color) ? color : fallback;
  });
};

const mixPaints = ({ colors, pattern }: FishDrawing): Paints => {
  const [body = '', fin = '', belly = ''] = readColors(colors);
  const isScaly = pattern === 'Scales';
  return {
    o: [fin, darken(0.62)],
    h: [body, lighten(pattern === 'Glow' ? 0.55 : 0.32)],
    b: [body],
    s: [body, darken(0.24)],
    w: [belly],
    f: [fin],
    e: ['#fff'],
    p: ['#141418'],
    mark: isScaly ? [body, darken(0.14)] : [fin],
    litMark: isScaly ? [body, lighten(0.12)] : [fin, lighten(0.25)],
  };
};

const isMarked = (pattern: FishPattern, x: number, y: number): boolean => {
  if (pattern === 'Stripes') return Math.floor(x / 3) % 2 === 1;
  return pattern === 'Spots' ? (x * 5 + y * 3) % 9 === 0 : pattern === 'Scales' && (x + (y % 2) * 2) % 4 === 0;
};

export const drawFish = (drawing: FishDrawing, scale: number): ImageData => {
  const { pattern, shape } = drawing;
  const rows = FISH_SHAPES[shape];
  const width = rows[0]?.length ?? 1;
  const firstMark = Math.round(width * MARKS_START);
  const lastMark = Math.round(width * MARKS_END);
  const paints = mixPaints(drawing);
  const context = openCanvas(width * scale, rows.length * scale);

  const choosePaint = (part: string, x: number, y: number): readonly string[] => {
    const canHaveMark = SKIN.includes(part) && x >= firstMark && x <= lastMark;
    const column = pattern === 'Stripes' ? x - firstMark : x;
    const name = part === LIT_SKIN ? 'litMark' : 'mark';
    return paints[canHaveMark && isMarked(pattern, column, y) ? name : part] ?? [];
  };

  for (const [y, row] of rows.entries()) {
    for (const { 0: part, index: x } of row.matchAll(FISH_PIXEL)) {
      for (const paint of choosePaint(part, x, y)) {
        context.fillStyle = paint;
        context.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
  return context.getImageData(0, 0, context.canvas.width, context.canvas.height);
};
