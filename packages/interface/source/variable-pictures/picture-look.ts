import type { ShownPicture } from '@volt/world';

const PLAIN_COLORS = [
  '#36b24a',
  '#8ddc35',
  '#ffd83d',
  '#ff9f24',
  '#df291e',
  '#42d4e8',
  '#3b7de3',
  '#8751d1',
  '#ff6fb3',
  '#8a533a',
  '#d6c28c',
  '#2fb7a8',
  '#4d5bd7',
  '#d64bc1',
  '#82cfff',
  '#ff5a1f',
  '#1f6f3a',
  '#1f3d8f',
  '#d8d8d8',
];
const METAL_COLORS = ['#cd7f32', '#c0c0c0', '#ffc83d', '#8eeaff', '#27c46b'];
const COLORS: ReadonlyMap<number, string> = new Map([
  ...PLAIN_COLORS.map((color, position): [number, string] => [position + 1, color]),
  ...METAL_COLORS.map((color, position): [number, string] => [position + 100, color]),
]);
const NO_COLOR = '#d8d8d8';
const RED_TO_GREEN = 1000;
const LEVEL_COLOR = 1001;
const RED_TO_GREEN_COLORS = ['#ef2318', '#fc9910', '#0dcd1e'];
const FIRST_LEVEL_HUE = 115;
const LEVEL_HUES = 245;

const readNumber = (shown: ShownPicture, option: string): number => Number(shown.options.get(option) ?? 0);

export const readRange = ({ picture, range }: ShownPicture): readonly [lowest: bigint, highest: bigint] => {
  const [lowest = picture.lowest, highest = picture.highest] = range;
  return [lowest, highest];
};

export const readFilledPart = (shown: ShownPicture): number => {
  if (shown.options.get('is_maxed') === 'true') return 1;
  const [lowest, highest] = readRange(shown);
  return Math.max(0, Math.min(1, Number(shown.value - lowest) / Number(highest - lowest)));
};

export const readLevel = (shown: ShownPicture): number => readNumber(shown, 'current_level');

const findLevelColor = (shown: ShownPicture): string => {
  const lastStep = readNumber(shown, 'max_level') - 1;
  const step = lastStep > 0 ? Math.min(1, (readLevel(shown) - 1) / lastStep) : 0;
  return `hsl(${FIRST_LEVEL_HUE + LEVEL_HUES * step} 74% 46%)`;
};

const findRedToGreen = (shown: ShownPicture): string | undefined =>
  RED_TO_GREEN_COLORS[Math.min(2, Math.floor(readFilledPart(shown) * RED_TO_GREEN_COLORS.length))];

export const findPictureColor = (shown: ShownPicture): string => {
  const { color, options } = shown.picture;
  if (color === RED_TO_GREEN) return findRedToGreen(shown) ?? NO_COLOR;
  if (color === LEVEL_COLOR) return findLevelColor(shown);
  return shown.options.get('delegated_color') ?? options.get('color') ?? COLORS.get(color) ?? NO_COLOR;
};
