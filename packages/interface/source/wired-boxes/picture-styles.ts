import type { LinkedChoice, Options } from '../wired-fields/plain-fields.tsx';

interface PictureStyle {
  readonly title: string;
  readonly colors: readonly number[];
  readonly sizes: readonly number[];
  readonly shapes: readonly number[];
  readonly usualColor: number;
  readonly usualSize: number;
}

const ONLY_ONE = -1;
const RED_TO_GREEN = 1000;
const LEVEL_COLOR = 1001;
const TEAM_COLOR = 1002;
const GREEN = 1;
const RED = 5;
const MEDIUM = 2;
const EXTRA_LARGE = 4;

const COLOR_TITLES = [
  'Green',
  'Lime',
  'Yellow',
  'Orange',
  'Red',
  'Cyan',
  'Blue',
  'Purple',
  'Pink',
  'Brown',
  'Beige',
  'Teal',
  'Indigo',
  'Magenta',
  'Light blue',
  'Fire orange',
  'Dark green',
  'Dark blue',
  'White',
];
const METAL_TITLES = ['Bronze', 'Silver', 'Gold', 'Diamond', 'Emerald'];

const TITLES_OF_COLORS: ReadonlyMap<number, string> = new Map([
  ...COLOR_TITLES.map((title, position): [number, string] => [position + 1, title]),
  ...METAL_TITLES.map((title, position): [number, string] => [position + 100, title]),
  [RED_TO_GREEN, 'From red to green'],
  [LEVEL_COLOR, 'Changes with the level'],
  [TEAM_COLOR, 'Colour of the team'],
]);

const TITLES_OF_SIZES: ReadonlyMap<number, string> = new Map([
  [0, 'Extra small'],
  [1, 'Small'],
  [2, 'Medium'],
  [3, 'Large'],
  [4, 'Extra large'],
  [100, 'Huge'],
]);

const TITLES_OF_SHAPES: ReadonlyMap<number, string> = new Map([
  [2, 'Blocks'],
  [3, 'Stripes'],
  [4, 'Arrows'],
]);

const PLAIN_COLORS = [...TITLES_OF_COLORS.keys()].filter((color) => color < RED_TO_GREEN);
const TEAM_COLORS = [...PLAIN_COLORS, TEAM_COLOR];
const ALL_SIZES = [0, 1, 2, 3, 4];
const BOSS_SIZES = [3, 4, 100];

const bar = (title: string, shape: number): PictureStyle => ({
  title,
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
};

const BOSS_STYLE = { sizes: BOSS_SIZES, shapes: [100], usualColor: RED, usualSize: EXTRA_LARGE };

const NUMBER_STYLE = { sizes: [ONLY_ONE], usualColor: GREEN, usualSize: ONLY_ONE };

const STATUS_TITLES = [
  'Energy',
  'Shield',
  'Magic',
  'Food',
  'Stamina',
  'Poison',
  'Mana',
  'Health',
  'Gold',
  'Gems',
  'Honour',
  'Reputation',
  'Cooldown',
  'Time left',
  'Burning',
  'Freezing',
  'Battery',
  'Repairing',
  'Stealth',
  'Upgrading',
  'Star power',
  'Water',
  'Christmas tree',
  'Snowball',
];

export const PICTURE_STYLES: Readonly<Record<string, readonly PictureStyle[]>> = {
  health: [
    { title: 'Bar', colors: [RED_TO_GREEN], sizes: [1, 2, 3], shapes: [10], usualColor: RED_TO_GREEN, usualSize: 2 },
    { title: 'Several hearts', colors: TEAM_COLORS, sizes: [2, 3], shapes: [12], usualColor: RED, usualSize: 2 },
    {
      title: 'Thermometer',
      colors: [ONLY_ONE],
      sizes: ALL_SIZES,
      shapes: [13],
      usualColor: ONLY_ONE,
      usualSize: MEDIUM,
    },
    {
      title: 'One heart',
      colors: TEAM_COLORS,
      sizes: [ONLY_ONE],
      shapes: [11],
      usualColor: RED,
      usualSize: ONLY_ONE,
    },
  ],
  progress: [bar('Plain', 0), bar('Blocks', 2), bar('Stripes', 3), bar('Arrows', 4), bar('Thin', 1)],
  level: [
    { ...LEVEL_STYLE, title: 'Level and bar', sizes: [1, 2, 3], shapes: [20] },
    { ...LEVEL_STYLE, title: 'Level, bar and numbers', sizes: [1, 2, 3, 4], shapes: [21] },
  ],
  status: STATUS_TITLES.map((title) => {
    const color = title === 'Battery' ? RED_TO_GREEN : ONLY_ONE;
    return { title, colors: [color], sizes: ALL_SIZES, shapes: [2, 3, 4], usualColor: color, usualSize: MEDIUM };
  }),
  boss: [
    { ...BOSS_STYLE, title: 'Bar with skulls', colors: [RED] },
    { ...BOSS_STYLE, title: 'Bar', colors: [...PLAIN_COLORS, RED_TO_GREEN, TEAM_COLOR] },
    { ...BOSS_STYLE, title: 'Snowman', colors: [ONLY_ONE], usualColor: ONLY_ONE },
  ],
  number: [
    { ...NUMBER_STYLE, title: 'Freeze', colors: [5, 1, 7, 3, 19, TEAM_COLOR], shapes: [201] },
    { ...NUMBER_STYLE, title: 'Shalimar', colors: TEAM_COLORS, shapes: [200] },
    { ...NUMBER_STYLE, title: 'Blocks', colors: TEAM_COLORS, shapes: [200] },
  ],
};

export const STYLE = 6;
export const COLOR = 7;
export const SIZE = 8;
export const SHAPE = 9;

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

const name = (values: readonly number[], titles: ReadonlyMap<number, string>): Options<number> =>
  values.map((value) => ({ value, title: titles.get(value) ?? 'The only one' }));

export const nameColors = (style: PictureStyle | undefined): Options<number> =>
  name(style?.colors ?? [], TITLES_OF_COLORS);
export const nameSizes = (style: PictureStyle | undefined): Options<number> =>
  name(style?.sizes ?? [], TITLES_OF_SIZES);
export const nameShapes = (style: PictureStyle | undefined): Options<number> =>
  name(style?.shapes ?? [], TITLES_OF_SHAPES);
