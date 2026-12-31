import { type FloorFurniture, readChosenColor } from '@volt/world';

const FIRST_COLOR_TAG = 'COLOR1';
const SECOND_COLOR_TAG = 'COLOR2';
const RECOLORABLE_TAG = 'recolorable';
const DEFAULT_FIRST_COLOR = 0xeeeeee;
const DEFAULT_SECOND_COLOR = 0x4b4b4b;

const readColor = (hexCode = ''): number | undefined => Number.parseInt(hexCode, 16) || undefined;

export type OwnColors = Pick<FloorFurniture, 'groupLook' | 'properties'>;

export const findOwnTint = (layerTag: string, furniture: OwnColors): number | undefined => {
  const { groupLook } = furniture;
  if (layerTag === RECOLORABLE_TAG) return readChosenColor(furniture);
  if (layerTag === FIRST_COLOR_TAG) return readColor(groupLook?.firstColor) ?? DEFAULT_FIRST_COLOR;
  if (layerTag === SECOND_COLOR_TAG) return readColor(groupLook?.secondColor) ?? DEFAULT_SECOND_COLOR;
  return undefined;
};
