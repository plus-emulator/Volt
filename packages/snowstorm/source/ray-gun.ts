import type { ArenaFurniture, Tile } from '@volt/world';

const RAY_GUN_CLASS = 'ads_igorraygun';
const REACH_IN_TILES = 15;

const FORWARD_STEPS: ReadonlyMap<number, Tile> = new Map([
  [0, { x: 0, y: -1 }],
  [2, { x: 1, y: 0 }],
  [4, { x: 0, y: 1 }],
  [6, { x: -1, y: 0 }],
]);

const SPREAD: readonly Tile[] = [
  { x: 0, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 0 },
  { x: -1, y: 1 },
  { x: -1, y: -1 },
  { x: 1, y: -1 },
  { x: 1, y: 1 },
];

export interface RayGun {
  readonly furnitureId: number;
  readonly rotation: number;
  readonly tileBehind: Tile;
  readonly targets: readonly Tile[];
}

const readRayGun = ({ id, length, rotation, width, x, y }: ArenaFurniture): RayGun | undefined => {
  const forward = FORWARD_STEPS.get(rotation);
  if (!forward) return undefined;
  const [across, down] = forward.x === 0 ? [width, length] : [length, width];
  return {
    furnitureId: id,
    rotation,
    tileBehind: { x: x + (forward.x < 0 ? across : -forward.x), y: y + (forward.y < 0 ? down : -forward.y) },
    targets: SPREAD.map((shift) => ({
      x: x + forward.x * REACH_IN_TILES + shift.x,
      y: y + forward.y * REACH_IN_TILES + shift.y,
    })),
  };
};

export const listRayGuns = (furniture: readonly ArenaFurniture[]): readonly RayGun[] =>
  furniture
    .filter(({ className }) => className === RAY_GUN_CLASS)
    .map(readRayGun)
    .filter((rayGun) => rayGun !== undefined);
