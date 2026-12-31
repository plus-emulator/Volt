import type { Tile } from '@volt/world';

const BITS_PER_WORD = 32;
const HALF_TILE = { width: 8, height: 4 };

export const LARGE_RADIUS = 10;
export const SMALL_RADIUS = 5;

const LARGE_EDGE = 2 * LARGE_RADIUS + 1;

export interface NearbyTile extends Tile {
  readonly number: number;
}

const listSpiral = (): readonly NearbyTile[] => {
  const tileCount = LARGE_EDGE ** 2;
  const tiles: NearbyTile[] = [{ x: 0, y: 0, number: 0 }];
  let [x, y, stepX, stepY] = [0, 0, 1, 0];
  for (let leg = 0; tiles.length < tileCount; leg += 1) {
    const length = Math.min(Math.floor(leg / 2) + 1, tileCount - tiles.length);
    for (let step = 0; step < length; step += 1) {
      x += stepX;
      y += stepY;
      tiles.push({ x, y, number: tiles.length });
    }
    [stepX, stepY] = [stepY, -stepX];
  }
  return tiles;
};

const TILES = listSpiral().toSorted((first, second) => first.y - second.y || first.x - second.x);

export const isWithin = (radius: number, { x, y }: Tile): boolean => Math.max(Math.abs(x), Math.abs(y)) <= radius;

export const listTiles = (radius: number): readonly NearbyTile[] => TILES.filter((tile) => isWithin(radius, tile));

const findTile = (tile: Tile): NearbyTile | undefined =>
  isWithin(LARGE_RADIUS, tile) ? TILES[(tile.y + LARGE_RADIUS) * LARGE_EDGE + tile.x + LARGE_RADIUS] : undefined;

const locateBit = (at: number, { number }: NearbyTile) => ({
  word: at + Math.floor(number / BITS_PER_WORD),
  bit: 1 << (number % BITS_PER_WORD),
});

export const isTileChosen = (numbers: readonly number[], at: number, tile: NearbyTile): boolean => {
  const { bit, word } = locateBit(at, tile);
  return ((numbers[word] ?? 0) & bit) !== 0;
};

export const hasFarTile = (numbers: readonly number[], at: number): boolean =>
  TILES.some((tile) => !isWithin(SMALL_RADIUS, tile) && isTileChosen(numbers, at, tile));

export const markTiles = (numbers: readonly number[], at: number, change: TileChange): readonly number[] => {
  const marked = [...numbers];
  for (const place of change.tiles) {
    const tile = findTile(place);
    if (!tile) continue;
    const { bit, word } = locateBit(at, tile);
    const known = marked[word] ?? 0;
    marked[word] = change.isChosen ? known | bit : known & ~bit;
  }
  return marked;
};

interface TileChange {
  readonly tiles: readonly Tile[];
  readonly isChosen: boolean;
}

export const listLine = (first: Tile, last: Tile): readonly Tile[] => {
  const [width, length] = [last.x - first.x, last.y - first.y];
  const stepCount = Math.max(Math.abs(width), Math.abs(length), 1);
  return Array.from({ length: stepCount + 1 }, (_tile, step) => ({
    x: first.x + Math.round((width * step) / stepCount),
    y: first.y + Math.round((length * step) / stepCount),
  }));
};

export const listRectangle = (first: Tile, last: Tile): readonly Tile[] =>
  TILES.filter(
    ({ x, y }) =>
      x >= Math.min(first.x, last.x) &&
      x <= Math.max(first.x, last.x) &&
      y >= Math.min(first.y, last.y) &&
      y <= Math.max(first.y, last.y),
  );

export const locatePointer = (radius: number, fromMiddle: number, fromTop: number): Tile => {
  const across = fromMiddle / (2 * HALF_TILE.width);
  const down = fromTop / (2 * HALF_TILE.height);
  return { x: Math.trunc(down + across - 1) - radius, y: Math.trunc(down - across - 1) - radius };
};

const CORNERS = [
  { side: 'north-west', x: -1, y: -1 },
  { side: 'north-east', x: 1, y: -1 },
  { side: 'south-east', x: 1, y: 1 },
  { side: 'south-west', x: -1, y: 1 },
] as const;

export const listEdges = (radius: number) => {
  const outside = radius + 1;
  const steps = Array.from({ length: 2 * radius + 1 }, (_step, position) => position - radius);
  return [
    ...steps.flatMap((x) => [
      { side: 'north', x, y: -outside },
      { side: 'south', x, y: outside },
    ]),
    ...steps.flatMap((y) => [
      { side: 'west', x: -outside, y },
      { side: 'east', x: outside, y },
    ]),
    ...CORNERS.map(({ side, x, y }) => ({ side, x: x * outside, y: y * outside })),
  ];
};
