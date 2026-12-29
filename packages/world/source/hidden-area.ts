import type { FloorPlan, Tile } from './floor-plan.ts';
import type { FloorFurniture } from './furniture.ts';

export interface HiddenArea {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly length: number;
  readonly isInverted: boolean;
}

export interface AreaHider {
  readonly isOn: boolean;
  readonly area: HiddenArea;
  readonly isInvisible: boolean;
  readonly hasWallFurniture: boolean;
}

export const readAreaHider = ({ numbers }: Pick<FloorFurniture, 'numbers'>): AreaHider => {
  const [power, x = 0, y = 0, width = 0, length = 0, ...options] = numbers;
  const [isInvisible = false, hasWallFurniture = false, isInverted = false] = options.map((option) => option === 1);
  return { isOn: power === 1, area: { x, y, width, length, isInverted }, isInvisible, hasWallFurniture };
};

const isInside = (tile: Tile, { isInverted, length, width, x, y }: HiddenArea): boolean => {
  const isInRectangle = tile.x >= x && tile.x < x + width && tile.y >= y && tile.y < y + length;
  return width > 0 && length > 0 && isInRectangle !== isInverted;
};

export const concealAreas = (floorPlan: FloorPlan, areas: Iterable<HiddenArea>): FloorPlan => {
  const hiddenAreas = [...areas];
  return hiddenAreas.length === 0
    ? floorPlan
    : floorPlan.withoutTiles((tile) => hiddenAreas.some((area) => isInside(tile, area)));
};
