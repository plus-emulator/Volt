import { type FieldText, ownWords } from '../wired-fields/field-text.ts';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { type LinkedChoice, titled } from '../wired-fields/plain-fields.tsx';

const ONLY_ONE = -1;
const RED_TO_GREEN = 1000;
const LEVEL_COLOR = 1001;
const TEAM_COLOR = 1002;
const GREEN = 1;
const RED = 5;
const MEDIUM = 2;
const EXTRA_LARGE = 4;

const PLAIN_COLORS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 100, 101, 102, 103, 104,
] as const;
const TEAM_COLORS = [...PLAIN_COLORS, TEAM_COLOR] as const;
const ALL_SIZES = [0, 1, 2, 3, 4] as const;
const BOSS_SIZES = [3, 4, 100] as const;

type PictureColor = (typeof TEAM_COLORS)[number] | typeof ONLY_ONE | typeof RED_TO_GREEN | typeof LEVEL_COLOR;
type PictureSize = (typeof ALL_SIZES)[number] | typeof ONLY_ONE | 100;
type PictureShape = 0 | 1 | 2 | 3 | 4 | 10 | 11 | 12 | 13 | 20 | 21 | 100 | 200 | 201;

interface PictureLook {
  readonly colors: readonly PictureColor[];
  readonly sizes: readonly PictureSize[];
  readonly shapes: readonly PictureShape[];
  readonly usualColor: PictureColor;
  readonly usualSize: PictureSize;
}

export interface PictureStyle extends PictureLook {
  readonly title: FieldText;
}

const bar = (shape: PictureShape): PictureLook => ({
  colors: TEAM_COLORS,
  sizes: ALL_SIZES,
  shapes: [shape],
  usualColor: GREEN,
  usualSize: MEDIUM,
});

const LEVEL_STYLE = {
  colors: [...PLAIN_COLORS, LEVEL_COLOR, TEAM_COLOR],
  usualColor: LEVEL_COLOR,
  usualSize: MEDIUM,
} as const;

const BOSS_STYLE = { sizes: BOSS_SIZES, shapes: [100], usualColor: RED, usualSize: EXTRA_LARGE } as const;

const NUMBER_STYLE = { sizes: [ONLY_ONE], usualColor: GREEN, usualSize: ONLY_ONE } as const;

const STATUS_STYLES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23] as const;
type StatusStyle = (typeof STATUS_STYLES)[number];
const BATTERY = 16;
const PROGRESS_SHAPES = [0, 2, 3, 4, 1] as const;

const nameStyles = (styles: readonly PictureLook[], names: readonly FieldOption[]): readonly PictureStyle[] =>
  styles.map((style, position) => ({ ...style, title: names[position]?.title ?? ownWords('') }));

const statusStyle = (style: StatusStyle, color: PictureColor = ONLY_ONE): PictureStyle => ({
  title: `wiredfurni.params.variablefx.style.status_bar.${style}`,
  colors: [color],
  sizes: ALL_SIZES,
  shapes: [2, 3, 4],
  usualColor: color,
  usualSize: MEDIUM,
});

export type PictureKind = 'health' | 'progress' | 'level' | 'status' | 'boss' | 'number';

export const PICTURE_STYLES: Readonly<Record<PictureKind, readonly PictureStyle[]>> = {
  health: nameStyles(
    [
      { colors: [RED_TO_GREEN], sizes: [1, 2, 3], shapes: [10], usualColor: RED_TO_GREEN, usualSize: 2 },
      { colors: TEAM_COLORS, sizes: [2, 3], shapes: [12], usualColor: RED, usualSize: 2 },
      { colors: [ONLY_ONE], sizes: ALL_SIZES, shapes: [13], usualColor: ONLY_ONE, usualSize: MEDIUM },
      { colors: TEAM_COLORS, sizes: [ONLY_ONE], shapes: [11], usualColor: RED, usualSize: ONLY_ONE },
    ],
    titled([0, 1, 2, 3], (style) => `wiredfurni.params.variablefx.style.health_points.${style}`),
  ),
  progress: nameStyles(
    PROGRESS_SHAPES.map(bar),
    titled([0, 1, 2, 3, 4], (style) => `wiredfurni.params.variablefx.style.progress_bar.${style}`),
  ),
  level: nameStyles(
    [
      { ...LEVEL_STYLE, sizes: [1, 2, 3], shapes: [20] },
      { ...LEVEL_STYLE, sizes: [1, 2, 3, 4], shapes: [21] },
    ],
    titled([0, 1], (style) => `wiredfurni.params.variablefx.style.levelling_progress.${style}`),
  ),
  status: STATUS_STYLES.map((style) => statusStyle(style, style === BATTERY ? RED_TO_GREEN : ONLY_ONE)),
  boss: nameStyles(
    [
      { ...BOSS_STYLE, colors: [RED] },
      { ...BOSS_STYLE, colors: [...PLAIN_COLORS, RED_TO_GREEN, TEAM_COLOR] },
      { ...BOSS_STYLE, colors: [ONLY_ONE], usualColor: ONLY_ONE },
    ],
    titled([0, 1, 2], (style) => `wiredfurni.params.variablefx.style.boss_bar.${style}`),
  ),
  number: nameStyles(
    [
      { ...NUMBER_STYLE, colors: [5, 1, 7, 3, 19, TEAM_COLOR], shapes: [201] },
      { ...NUMBER_STYLE, colors: TEAM_COLORS, shapes: [200] },
      { ...NUMBER_STYLE, colors: TEAM_COLORS, shapes: [200] },
    ],
    titled([0, 1, 2], (style) => `wiredfurni.params.variablefx.style.number_display.${style}`),
  ),
};

export const STYLE = 6;
export const COLOR = 7;
export const SIZE = 8;
export const SHAPE = 9;
export const SEGMENTS = 20;
export const SUB_SHAPE = 21;
export const ICON_SIDE = 21;

export const listStyles = (styles: readonly PictureStyle[]): readonly LinkedChoice[] =>
  styles.map(({ shapes, title, usualColor, usualSize }, value) => ({
    value,
    title,
    follow: (numbers) =>
      numbers
        .with(COLOR, usualColor)
        .with(SIZE, usualSize)
        .with(SHAPE, shapes[0] ?? ONLY_ONE),
  }));

const nameColors = (style: PictureStyle | undefined): readonly FieldOption[] =>
  titled(style?.colors ?? [], (color) => `wiredfurni.params.variablefx.color.${color}`);
const nameSizes = (style: PictureStyle | undefined): readonly FieldOption[] =>
  titled(style?.sizes ?? [], (size) => `wiredfurni.params.variablefx.width.${size}`);
const nameShapes = (style: PictureStyle | undefined): readonly FieldOption[] =>
  titled(style?.shapes ?? [], (shape) => `wiredfurni.params.variablefx.renderer.${shape}`);

export interface PicturePart {
  readonly title: FieldText;
  readonly at: number;
  readonly list: typeof nameColors;
  readonly findUsual: (style: PictureStyle | undefined) => number | undefined;
}

export const PICTURE_PARTS: readonly PicturePart[] = [
  {
    title: 'wiredfurni.params.variablefx.visualization.color',
    at: COLOR,
    list: nameColors,
    findUsual: (style) => style?.usualColor,
  },
  {
    title: 'wiredfurni.params.variablefx.visualization.width',
    at: SIZE,
    list: nameSizes,
    findUsual: (style) => style?.usualSize,
  },
  {
    title: 'wiredfurni.params.variablefx.visualization.renderer',
    at: SHAPE,
    list: nameShapes,
    findUsual: (style) => style?.shapes[0],
  },
];
