import type { ShownPicture, VariablePicture } from '@volt/world';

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
const METALS = new Set(METAL_COLORS.keys().map((position) => position + 100));
const COLORS: ReadonlyMap<number, string> = new Map([
  ...PLAIN_COLORS.map((color, position): [number, string] => [position + 1, color]),
  ...METAL_COLORS.map((color, position): [number, string] => [position + 100, color]),
]);
const NO_COLOR = '#ffffff';
export const TEAM_COLOR = 1002;
const NO_TEAM = '#d8d8d8';
const RED_TO_GREEN = 1000;
const LEVEL_COLOR = 1001;
const RED_TO_GREEN_COLORS = ['#ef2318', '#fc9910', '#0dcd1e'];
const FIRST_LEVEL_HUE = 115;
const LEVEL_HUES = 245;

export interface ShownAmount {
  readonly level: number;
  readonly filled: number;
}

export const isMetallic = ({ color, options }: VariablePicture): boolean => {
  const wanted = options.get('metallic');
  return wanted === undefined ? METALS.has(color) : wanted === 'true';
};

const findLevelColor = ({ options }: ShownPicture, level: number): string => {
  const steps = Number(options.get('max_level') ?? 0) - 1;
  const lastPart = options.get('is_maxed') === 'true' ? 1 : 0;
  const part = steps > 0 ? Math.max(0, Math.min(1, (level - 1) / steps)) : lastPart;
  return `hsl(${FIRST_LEVEL_HUE + LEVEL_HUES * part} 74% 46%)`;
};

const findRedToGreen = (filled: number): string | undefined =>
  RED_TO_GREEN_COLORS[Math.min(2, Math.floor(filled * RED_TO_GREEN_COLORS.length))];

export const findPictureColor = (shown: ShownPicture, { filled, level }: ShownAmount): string => {
  const { color, options } = shown.picture;
  if (color === RED_TO_GREEN) return findRedToGreen(filled) ?? NO_COLOR;
  if (color === LEVEL_COLOR) return findLevelColor(shown, level);
  if (color === TEAM_COLOR) return shown.options.get('delegated_color') ?? NO_TEAM;
  return options.get('color') ?? COLORS.get(color) ?? NO_COLOR;
};
