import { poseAvatar } from '@volt/hotel/pose-avatar.ts';
import {
  type Avatar,
  type FloorFurniture,
  FloorPlan,
  PLAIN_FURNITURE,
  type Room,
  type Tile,
  type WallFurniture,
} from '@volt/world';
import { chooseFigure } from './choose-figure.ts';
import { type FurnitureModel, type FurnitureRange, WALL_FURNITURE } from './furniture-models.ts';
import { choose, createRandom, type Random } from './random.ts';

const CELL_SIZE = 2;
const LARGE_FURNITURE_SHARE = 0.3;
const TILES_PER_WALL_FURNITURE = 3;
const WALL_STEPS_PER_TILE = 32;
const BEHIND_FLOOR = -1;
const ROTATIONS = [0, 2, 4, 6];
const DANCES = [1, 2, 3, 4];

interface RoomOptions {
  readonly seed: number;
  readonly size: number;
  readonly furnishedShare: number;
  readonly furniture: FurnitureRange;
  readonly avatarCount: number;
  readonly dancerCount?: number;
}

export interface RoomPlan {
  readonly heightmap: string;
  readonly floorFurniture: readonly FloorFurniture[];
  readonly wallFurniture: readonly WallFurniture[];
  readonly avatars: readonly Avatar[];
  readonly freeTiles: readonly Tile[];
}

const listTiles = (size: number, step: number): readonly Tile[] =>
  Array.from({ length: (size / step) ** 2 }, (_tile, position) => ({
    x: (position % (size / step)) * step,
    y: Math.floor(position / (size / step)) * step,
  }));

const listCellTiles = (cell: Tile): readonly Tile[] =>
  listTiles(CELL_SIZE, 1).map(({ x, y }) => ({ x: cell.x + x, y: cell.y + y }));

const placeModel = (
  { state, typeId }: FurnitureModel,
  { x, y }: Tile,
  rotation: number,
): Omit<FloorFurniture, 'id'> => ({ ...PLAIN_FURNITURE, typeId, state, rotation, position: { x, y, z: 0 } });

const fillCell = (
  cell: Tile,
  { large, small }: FurnitureRange,
  random: Random,
): readonly Omit<FloorFurniture, 'id'>[] => {
  const tiles = listCellTiles(cell);
  if (random() >= LARGE_FURNITURE_SHARE) {
    return tiles.map((tile) => placeModel(choose(random, small), tile, choose(random, ROTATIONS)));
  }
  const model = choose(random, large);
  return tiles
    .filter(({ x, y }) => (x - cell.x) % model.width === 0 && (y - cell.y) % model.length === 0)
    .map((tile) => placeModel(model, tile, 0));
};

const hangFurniture = (size: number, random: Random): readonly WallFurniture[] =>
  Array.from({ length: Math.floor(size / TILES_PER_WALL_FURNITURE) }, (_spot, position) => {
    const along = position * TILES_PER_WALL_FURNITURE + 1;
    return [
      { side: 'left', x: BEHIND_FLOOR, y: along, stepsAcross: 8, stepsDown: 40 } as const,
      { side: 'right', x: along, y: BEHIND_FLOOR, stepsAcross: 14, stepsDown: 40 } as const,
    ];
  })
    .flat()
    .map((spot, position) => {
      const { state, typeId } = choose(random, WALL_FURNITURE);
      return { id: position + 1, typeId, ownerId: 0, spot, state, rental: undefined, usableBy: 'nobody' };
    });

const inviteAvatars = (
  { avatarCount, dancerCount = 0 }: RoomOptions,
  freeTiles: readonly Tile[],
  random: Random,
): readonly Avatar[] =>
  Array.from({ length: avatarCount }, (_avatar, roomIndex) => {
    const rotation = choose(random, ROTATIONS);
    return {
      ...poseAvatar({ kind: 'player', figure: chooseFigure(random) }),
      roomIndex,
      accountId: roomIndex + 1,
      danceNumber: roomIndex < dancerCount ? choose(random, DANCES) : 0,
      position: { ...choose(random, freeTiles), z: 0 },
      headRotation: rotation,
      bodyRotation: rotation,
    };
  });

export const planRoom = (options: RoomOptions): RoomPlan => {
  const { furnishedShare, furniture, seed, size } = options;
  const random = createRandom(seed);
  const cells = listTiles(size, CELL_SIZE).map((cell) => ({ cell, isFurnished: random() < furnishedShare }));
  const freeTiles = cells.filter(({ isFurnished }) => !isFurnished).flatMap(({ cell }) => listCellTiles(cell));
  return {
    heightmap: Array.from({ length: size }, () => '0'.repeat(size)).join('\n'),
    floorFurniture: cells
      .filter(({ isFurnished }) => isFurnished)
      .flatMap(({ cell }) => fillCell(cell, furniture, random))
      .map((placed, position) => ({ ...placed, id: position + 1 })),
    wallFurniture: hangFurniture(size, random),
    avatars: inviteAvatars(options, freeTiles, random),
    freeTiles,
  };
};

export const enterRoom = (room: Room, { avatars, floorFurniture, heightmap, wallFurniture }: RoomPlan): void => {
  room.clear();
  room.buildFloor(new FloorPlan(heightmap), WALL_STEPS_PER_TILE);
  for (const furniture of floorFurniture) room.placeFloorFurniture(furniture);
  for (const furniture of wallFurniture) room.placeWallFurniture(furniture);
  for (const avatar of avatars) room.addAvatar(avatar);
};
