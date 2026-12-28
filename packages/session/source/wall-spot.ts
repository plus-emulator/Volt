import type { WallSpot } from '@volt/world';

const WALL_POSITION = /^:w=(-?\d+),(-?\d+) l=(-?\d+),(-?\d+) (l|r)/;

export const readWallSpot = (wallPosition: string): WallSpot => {
  const [, x = 0, y = 0, stepsAcross = 0, stepsDown = 0, side] = WALL_POSITION.exec(wallPosition) ?? [];
  return {
    side: side === 'r' ? 'right' : 'left',
    x: Number(x),
    y: Number(y),
    stepsAcross: Number(stepsAcross),
    stepsDown: Number(stepsDown),
  };
};

export const writeWallPosition = ({ stepsAcross, stepsDown, side, x, y }: WallSpot): string =>
  `:w=${x},${y} l=${stepsAcross},${stepsDown} ${side === 'right' ? 'r' : 'l'}`;
