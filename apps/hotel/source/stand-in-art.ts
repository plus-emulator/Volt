import {
  type ArtBundle,
  BODY_BUNDLE,
  FigureArt,
  type FurnitureArt,
  type PetArt,
  readFurnitureArt,
  readPetArt,
  readSpriteAssets,
} from '@volt/scene';

interface Shape {
  readonly width: number;
  readonly height: number;
  readonly isInside: (x: number, y: number) => boolean;
  readonly shade: (x: number, y: number) => number;
}

const CLEAR = 0;
const OUTLINE = 1;
const LIGHT = 2;
const MIDDLE = 3;
const DARK = 4;
const PALETTE = Uint32Array.of(0, 0xff_5c_52_4a, 0xff_d8_d2_cc, 0xff_bc_b4_ac, 0xff_a0_97_8e);
const NAME = 'stand_in';
const ROOM_SPRITE_SIZE = 64;
const POSTURE_CODES = ['std', 'lay'];
const FIGURE_WIDTH = 27;
const FIGURE_LEFT = -20;
const DRAWN_DIRECTIONS = [0, 1, 2, 3, 7];

const createOval = (width: number, height: number): Shape => ({
  width,
  height,
  isInside: (x, y) => ((2 * x + 1) / width - 1) ** 2 + ((2 * y + 1) / height - 1) ** 2 <= 1,
  shade: (x) => (2 * x < width ? LIGHT : MIDDLE),
});

const BOX_SIDE = 24;
const BOX: Shape = {
  width: 2 * BOX_SIDE,
  height: 2 * BOX_SIDE,
  isInside: (x, y) => {
    const slope = Math.abs(x + 1 / 2 - BOX_SIDE) / 2;
    return y >= slope && y < 2 * BOX_SIDE - slope;
  },
  shade: (x, y) => {
    if (y < BOX_SIDE - Math.abs(x + 1 / 2 - BOX_SIDE) / 2) return LIGHT;
    return x < BOX_SIDE ? MIDDLE : DARK;
  },
};

const FRAME_SIZE = 32;
const FRAME: Shape = {
  width: FRAME_SIZE,
  height: FRAME_SIZE + FRAME_SIZE / 2,
  isInside: (x, y) => {
    const top = (FRAME_SIZE - x) / 2;
    return x >= 0 && x < FRAME_SIZE && y >= top && y < top + FRAME_SIZE;
  },
  shade: () => LIGHT,
};

const drawShape = ({ height, isInside, shade, width }: Shape): readonly number[] =>
  Array.from({ length: width * height }, (_pixel, position) => {
    const x = position % width;
    const y = Math.floor(position / width);
    if (!isInside(x, y)) return CLEAR;
    const isInner = isInside(x - 1, y) && isInside(x + 1, y) && isInside(x, y - 1) && isInside(x, y + 1);
    return isInner ? shade(x, y) : OUTLINE;
  });

const createBundle = (shapes: Readonly<Record<string, Shape>>, description: object): ArtBundle => ({
  description: {
    ...description,
    frames: Object.fromEntries(Object.entries(shapes).map(([name, { height, width }]) => [name, [width, height]])),
  },
  palette: PALETTE,
  colorIndexes: Uint8Array.from(Object.values(shapes).flatMap(drawShape)),
});

const createObjectBundle = (shape: Shape, assets: Readonly<Record<number, object>>): ArtBundle =>
  createBundle(
    { shape },
    {
      name: NAME,
      assets: Object.fromEntries(
        Object.entries(assets).map(([direction, asset]) => [
          `${NAME}_64_a_${direction}_0`,
          { source: 'shape', ...asset },
        ]),
      ),
      visualizations: [
        {
          size: ROOM_SPRITE_SIZE,
          layerCount: 1,
          directions: Object.fromEntries(Object.keys(assets).map((direction) => [direction, {}])),
        },
      ],
    },
  );

const createFigure = (): FigureArt => {
  const shapes = { bd: createOval(FIGURE_WIDTH, 58), hd: createOval(FIGURE_WIDTH, 29) };
  const places = { bd: { x: FIGURE_LEFT, y: 52 }, hd: { x: FIGURE_LEFT, y: 74 } };
  const assets = Object.entries(places).flatMap(([type, { x, y }]) =>
    POSTURE_CODES.flatMap((code) =>
      DRAWN_DIRECTIONS.map((direction) => [`h_${code}_${type}_1_${direction}_0`, { source: type, x, y }] as const),
    ),
  );
  const bundle = createBundle(shapes, { assets: Object.fromEntries(assets) });
  const parts = Object.keys(shapes).map((type) => ({
    type,
    id: '1',
    tint: 0xffffff,
    alpha: 1,
    bundleName: BODY_BUNDLE,
  }));
  return new FigureArt(parts, new Map([[BODY_BUNDLE, readSpriteAssets(bundle)]]));
};

const createFurniture = (shape: Shape, assets: Readonly<Record<number, object>>): FurnitureArt | undefined =>
  readFurnitureArt(NAME, createObjectBundle(shape, assets));

export const STAND_IN_FIGURE = createFigure();
export const STAND_IN_PET: PetArt | undefined = readPetArt(
  NAME,
  createObjectBundle(createOval(34, 24), { 0: { x: 17, y: 18 } }),
);
export const STAND_IN_FURNITURE = {
  floor: createFurniture(BOX, { 0: { x: 24, y: 32 } }),
  wall: createFurniture(FRAME, { 2: { x: 16, y: 24 }, 4: { x: 16, y: 24, flipH: true } }),
};
