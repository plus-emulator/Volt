import type { GroupColor } from '@volt/world';
import type { ColorOption } from '../color-choice/color-choice.tsx';

export const findHexCode = (colors: readonly GroupColor[], colorId: number): string =>
  (colors.find(({ id }) => id === colorId) ?? colors[0])?.hexCode ?? '';

export const findColorId = (colors: readonly GroupColor[], hexCode: string): number =>
  colors.find((color) => color.hexCode === hexCode)?.id ?? 0;

export const listColorOptions = (colors: readonly GroupColor[]): readonly ColorOption[] =>
  colors.map(({ hexCode }) => ({ hexCode, name: `#${hexCode}` }));
