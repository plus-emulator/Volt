import type { ProductPreview, StagedProduct } from '@volt/interface';
import {
  type Avatar,
  type FloorFurniture,
  FloorPlan,
  type GroupLook,
  PLAIN_FURNITURE,
  type Position,
  Room,
  type WallFurniture,
} from '@volt/world';
import { poseAvatar } from './pose-avatar.ts';
import { type ArtSources, RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';

const SHOWN_ID = 1;
const WALL_STEPS_PER_TILE = 32;
const FLOOR_PLAN = new FloorPlan('000\n000\n000', 0);
const CENTER: Position = { x: 1, y: 1, z: 0 };
const FRONT_ROTATION = 2;
const ROTATION_COUNT = 8;
const NEUTRAL_APPEARANCE = { floor: '110', wallpaper: '99999', landscape: '1.1' };
const WINDOW_CLASS = 'window_double_default';
const PREVIEW_SHIFTS = { floor: { x: 0, y: 48 }, wall: { x: -48, y: 80 } };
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

interface PreviewOptions {
  readonly artSources: ArtSources;
  readonly findFigure: () => string;
}

export const openProductPreview = (container: Element, { artSources, findFigure }: PreviewOptions): ProductPreview => {
  const room = new Room();
  const roomCanvas = new RoomCanvas(room, new RoomArt(artSources));
  let shownProduct: StagedProduct | undefined;

  const showWallProduct = async (product: StagedProduct): Promise<void> => {
    const { typeId, variant } = product;
    const names = await artSources.names;
    if (shownProduct !== product) return;
    const decoration = DECORATIONS[names.wall.get(typeId)?.className ?? ''];
    if (decoration) room.decorate({ [decoration]: variant });
    if (!decoration) room.placeWallFurniture(hangOnWall(typeId, variant));
    if (decoration !== 'landscape') return;
    const window = names.wall.entries().find(([, { className }]) => className === WINDOW_CLASS);
    if (window) room.placeWallFurniture(hangOnWall(window[0], ''));
  };
  const showAvatar = (kind: Avatar['kind'], figure: string, effectNumber = 0): void =>
    room.addAvatar({ ...poseAvatar({ kind, figure }), roomIndex: SHOWN_ID, effectNumber, position: CENTER });
  const show = (product: StagedProduct, groupLook: GroupLook | undefined): void => {
    shownProduct = product;
    room.clear();
    room.buildFloor(FLOOR_PLAN, WALL_STEPS_PER_TILE);
    room.decorate(NEUTRAL_APPEARANCE);
    roomCanvas.panFrom({ x: 0, y: 0 }, product.kind === 'wall' ? PREVIEW_SHIFTS.wall : PREVIEW_SHIFTS.floor);
    if (product.kind === 'floor') room.placeFloorFurniture(placeOnFloor(product, groupLook));
    else if (product.kind === 'effect') showAvatar('player', findFigure(), product.typeId);
    else if (product.kind === 'bot' || product.kind === 'pet') showAvatar(product.kind, product.variant);
    else void showWallProduct(product);
  };
  const turn = (): void => {
    const furniture = room.floorFurniture.get(SHOWN_ID);
    const avatar = room.avatars.get(SHOWN_ID);
    const turnedFurniture = furniture && roomCanvas.scene.findTurnedFurniture(furniture);
    if (turnedFurniture) room.placeFloorFurniture(turnedFurniture);
    if (!avatar) return;
    const rotation = (avatar.bodyRotation + 1) % ROTATION_COUNT;
    room.changeAvatar(SHOWN_ID, { bodyRotation: rotation, headRotation: rotation });
  };

  roomCanvas.attachTo(container);
  return { show, turn, close: () => roomCanvas.close() };
};
