import type { ProductPreview, StagedProduct, TurnStep } from '@volt/interface';
import {
  type Avatar,
  type FloorFurniture,
  FloorPlan,
  type GroupLook,
  PLAIN_FURNITURE,
  type Position,
  readColorVariant,
  Room,
  type WallFurniture,
} from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import { ProductFraming } from './product-framing.ts';
import { poseAvatar } from './pose-avatar.ts';
import { type ArtSources, RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';
import { StagedPlayer } from './staged-player.ts';
import { turnProduct } from './turn-product.ts';

const SHOWN_ID = 1;
const WALL_STEPS_PER_TILE = 32;
const ROOM_SIZE = 7;
const FLOOR_PLAN = new FloorPlan(Array.from({ length: ROOM_SIZE }, () => '0'.repeat(ROOM_SIZE)).join('\n'), 0);
const CENTER: Position = { x: 1, y: 1, z: 0 };
const FRONT_ROTATION = 2;
const NEUTRAL_APPEARANCE = { floor: '110', wallpaper: '99999', landscape: '1.1' };
const WINDOW_CLASS = 'window_double_default';
const DECORATIONS: Readonly<Record<string, 'floor' | 'wallpaper' | 'landscape'>> = {
  floor: 'floor',
  wallpaper: 'wallpaper',
  landscape: 'landscape',
};

const placeOnFloor = ({ typeId, variant }: StagedProduct, groupLook: GroupLook | undefined): FloorFurniture => ({
  ...PLAIN_FURNITURE,
  id: SHOWN_ID,
  typeId,
  state: variant,
  properties: readColorVariant(variant),
  texts: ['', variant],
  rotation: FRONT_ROTATION,
  position: CENTER,
  groupLook,
});

const hangOnWall = (typeId: number, state: string): WallFurniture => ({
  id: SHOWN_ID,
  typeId,
  ownerId: PLAIN_FURNITURE.ownerId,
  usableBy: PLAIN_FURNITURE.usableBy,
  state,
  spot: { side: 'right', x: 1, y: -1, stepsAcross: 16, stepsDown: 64 },
});

const findWindow = ({ wall }: FurnitureNames): number | undefined =>
  wall.entries().find(([, { className }]) => className === WINDOW_CLASS)?.[0];

const placePet = ({ variant }: StagedProduct): Avatar => ({
  ...poseAvatar({ kind: 'pet', figure: variant }),
  roomIndex: SHOWN_ID,
  position: CENTER,
});

const clearStage = (room: Room): void => {
  room.clear();
  room.buildFloor(FLOOR_PLAN, WALL_STEPS_PER_TILE);
  room.decorate(NEUTRAL_APPEARANCE);
};

interface WallStage {
  readonly room: Room;
  readonly framing: ProductFraming;
  readonly names: FurnitureNames;
}

const hangProduct = ({ framing, names, room }: WallStage, { typeId, variant }: StagedProduct): void => {
  const decoration = DECORATIONS[names.wall.get(typeId)?.className ?? ''];
  if (!decoration) {
    room.placeWallFurniture(hangOnWall(typeId, variant));
    return;
  }
  room.decorate({ [decoration]: variant });
  if (decoration !== 'landscape') {
    framing.frameTile(CENTER);
    return;
  }
  const window = findWindow(names);
  if (window !== undefined) room.placeWallFurniture(hangOnWall(window, ''));
};

interface PreviewOptions {
  readonly artSources: ArtSources;
  readonly findFigure: () => string;
  readonly loadDressedFigure: (typeId: number) => Promise<string | undefined>;
}

export const openProductPreview = (
  container: Element,
  { artSources, findFigure, loadDressedFigure }: PreviewOptions,
): ProductPreview => {
  const room = new Room();
  const roomCanvas = new RoomCanvas(room, new RoomArt(artSources), { onShift: () => framing.frameShown() });
  const spot = { room, position: CENTER, roomIndex: SHOWN_ID };
  const framing = new ProductFraming(spot, roomCanvas);
  const player = new StagedPlayer(spot);
  let shownProduct: StagedProduct | undefined;

  const showWallProduct = async (product: StagedProduct): Promise<void> => {
    const names = await artSources.names;
    if (shownProduct === product) hangProduct({ room, framing, names }, product);
  };
  const showFloorProduct = async (product: StagedProduct, groupLook: GroupLook | undefined): Promise<void> => {
    const dressedFigure = await loadDressedFigure(product.typeId).catch(() => undefined);
    if (shownProduct !== product) return;
    if (dressedFigure) {
      player.wear(dressedFigure, 0);
      return;
    }
    player.leave();
    room.placeFloorFurniture(placeOnFloor(product, groupLook));
  };
  const show = async (product: StagedProduct, groupLook: GroupLook | undefined): Promise<boolean> => {
    shownProduct = product;
    framing.reset();
    clearStage(room);
    if (product.kind !== 'floor' && product.kind !== 'effect') player.leave();
    if (product.kind === 'floor') await showFloorProduct(product, groupLook);
    else if (product.kind === 'effect') player.wear(findFigure(), product.typeId);
    else if (product.kind === 'pet') room.addAvatar(placePet(product));
    else await showWallProduct(product);
    return player.isShown;
  };
  const turn = (step: TurnStep): void => {
    framing.reset();
    if (player.isShown) player.turn(step);
    else turnProduct({ room, scene: roomCanvas.scene, shownId: SHOWN_ID }, step);
  };

  roomCanvas.attachTo(container);
  return { show, turn, changePose: () => player.changePose(), close: () => roomCanvas.close() };
};
