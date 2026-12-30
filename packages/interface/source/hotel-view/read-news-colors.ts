interface NewsColors {
  readonly textColor: string;
  readonly etchingColor: string;
  readonly etchingSide: 'top' | 'bottom';
}

const OFFICIAL_COLORS: NewsColors = { textColor: '#000000', etchingColor: '#ffffff', etchingSide: 'bottom' };
const COLOR_PATTERN = /^#[\da-f]{6}$/i;
const ETCHING_SIDES = new Set<unknown>(['top', 'bottom']);

const isColor = (value: unknown): boolean => typeof value === 'string' && COLOR_PATTERN.test(value);

const isNewsColors = (value: unknown): value is NewsColors =>
  typeof value === 'object' &&
  value !== null &&
  'textColor' in value &&
  isColor(value.textColor) &&
  'etchingColor' in value &&
  isColor(value.etchingColor) &&
  'etchingSide' in value &&
  ETCHING_SIDES.has(value.etchingSide);

export const readNewsColors = (value: unknown): NewsColors => (isNewsColors(value) ? value : OFFICIAL_COLORS);
