import type { GroupLook } from '@volt/world';

const FIRST_COLOR_TAG = 'COLOR1';
const SECOND_COLOR_TAG = 'COLOR2';
const DEFAULT_FIRST_COLOR = 0xeeeeee;
const DEFAULT_SECOND_COLOR = 0x4b4b4b;

const readColor = (hexCode = ''): number | undefined => Number.parseInt(hexCode, 16) || undefined;

export const findGroupTint = (layerTag: string, groupLook: GroupLook | undefined): number | undefined => {
  if (layerTag === FIRST_COLOR_TAG) return readColor(groupLook?.firstColor) ?? DEFAULT_FIRST_COLOR;
  if (layerTag === SECOND_COLOR_TAG) return readColor(groupLook?.secondColor) ?? DEFAULT_SECOND_COLOR;
  return undefined;
};
