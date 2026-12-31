import type { GroupColor } from '@volt/world';

export const findColor = (colors: readonly GroupColor[], colorId: number): GroupColor | undefined =>
  colors.find(({ id }) => id === colorId) ?? colors[0];

export const findHexCode = (colors: readonly GroupColor[], colorId: number): string =>
  findColor(colors, colorId)?.hexCode ?? '';
