import type { PacketReader } from './packet-reader.ts';

interface Glide {
  readonly fromX: number;
  readonly fromY: number;
  readonly toX: number;
  readonly toY: number;
  readonly fromZ: number;
  readonly toZ: number;
  readonly id: number;
}

export interface AvatarGlide extends Glide {
  readonly kind: 'avatar';
  readonly style: number;
  readonly milliseconds: number;
  readonly bodyRotation: number;
  readonly headRotation: number;
}

export interface FurnitureGlide extends Glide {
  readonly kind: 'furniture';
  readonly milliseconds: number;
  readonly rotation: number;
}

interface WallFurnitureMove {
  readonly kind: 'wallFurniture';
  readonly id: number;
  readonly isRight: boolean;
  readonly x: number;
  readonly y: number;
  readonly stepsAcross: number;
  readonly stepsDown: number;
}

interface AvatarTurn {
  readonly kind: 'turn';
  readonly roomIndex: number;
  readonly bodyRotation: number;
  readonly headRotation: number;
}

export type WiredMove = AvatarGlide | AvatarTurn | FurnitureGlide | WallFurnitureMove;

const WALL_START_NUMBERS = 4;

const readGlide = (reader: PacketReader): Glide => ({
  fromX: reader.readInteger(),
  fromY: reader.readInteger(),
  toX: reader.readInteger(),
  toY: reader.readInteger(),
  fromZ: reader.readDecimal(),
  toZ: reader.readDecimal(),
  id: reader.readInteger(),
});

const skipOptionalInteger = (reader: PacketReader): void => {
  if (reader.readBoolean()) reader.readInteger();
};

const readAvatarGlide = (reader: PacketReader): AvatarGlide => {
  const glide: AvatarGlide = {
    kind: 'avatar',
    ...readGlide(reader),
    style: reader.readInteger(),
    milliseconds: reader.readInteger(),
    bodyRotation: reader.readInteger(),
    headRotation: reader.readInteger(),
  };
  skipOptionalInteger(reader);
  return glide;
};

const readFurnitureGlide = (reader: PacketReader): FurnitureGlide => {
  const glide: FurnitureGlide = {
    kind: 'furniture',
    ...readGlide(reader),
    milliseconds: reader.readInteger(),
    rotation: reader.readInteger(),
  };
  skipOptionalInteger(reader);
  skipOptionalInteger(reader);
  return glide;
};

const readWallFurnitureMove = (reader: PacketReader): WallFurnitureMove => {
  const id = reader.readInteger();
  const isRight = reader.readBoolean();
  for (let position = 0; position < WALL_START_NUMBERS; position += 1) reader.readInteger();
  const move: WallFurnitureMove = {
    kind: 'wallFurniture',
    id,
    isRight,
    x: reader.readInteger(),
    y: reader.readInteger(),
    stepsAcross: reader.readInteger(),
    stepsDown: reader.readInteger(),
  };
  reader.readInteger();
  return move;
};

const readAvatarTurn = (reader: PacketReader): AvatarTurn => ({
  kind: 'turn',
  roomIndex: reader.readInteger(),
  bodyRotation: reader.readInteger(),
  headRotation: reader.readInteger(),
});

const MOVE_READERS: ReadonlyMap<number, (reader: PacketReader) => WiredMove> = new Map<
  number,
  (reader: PacketReader) => WiredMove
>([
  [0, readAvatarGlide],
  [1, readFurnitureGlide],
  [2, readWallFurnitureMove],
  [3, readAvatarTurn],
]);

export const readWiredMove = (reader: PacketReader): WiredMove => {
  const type = reader.readInteger();
  const readMove = MOVE_READERS.get(type);
  if (!readMove) throw new RangeError(`Wired move ${type} is unknown`);
  return readMove(reader);
};
