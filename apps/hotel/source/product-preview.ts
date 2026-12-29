import type { ProductPreview } from '@volt/interface';
import {
  type Avatar,
  type CatalogueProduct,
  type FloorFurniture,
  FloorPlan,
  type Position,
  Room,
  type WallFurniture,
} from '@volt/world';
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
const CAMERA_SHIFTS = { floor: { x: 0, y: 48 }, wall: { x: -48, y: 64 } };
const DECORATIONS: Readonly<Record<string, 'floor' | 'wallpaper' | 'landscape'>> = {
  floor: 'floor',
  wallpaper: 'wallpaper',
  landscape: 'landscape',
};

const placeOnFloor = ({ typeId, variant }: CatalogueProduct): FloorFurniture => ({
  id: SHOWN_ID,
  typeId,
  state: variant,
  rotation: FRONT_ROTATION,
  position: CENTER,
  step: undefined,
  rolledAt: undefined,
});

const hangOnWall = (typeId: number, state: string): WallFurniture => ({
  id: SHOWN_ID,
  typeId,
  state,
  spot: { side: 'right', x: 1, y: -1, stepsAcross: 16, stepsDown: 64 },
});

const poseAvatar = (figure: string, effectNumber: number): Avatar => ({
  kind: 'player',
  roomIndex: SHOWN_ID,
  accountId: 0,
  name: '',
  figure,
  gender: 'M',
  motto: '',
  groupName: '',
  achievementScore: 0,
  danceNumber: 0,
  effectNumber,
  carriedItemId: 0,
  isAsleep: false,
  isTyping: false,
  position: CENTER,
  step: undefined,
  posture: 'stand',
  postureHeight: 0,
  petPosture: '',
  headRotation: FRONT_ROTATION,
  bodyRotation: FRONT_ROTATION,
  rightsLevel: 0,
});

interface PreviewOptions {
  readonly artSources: ArtSources;
  readonly findFigure: () => string;
}

export const openProductPreview = (container: Element, { artSources, findFigure }: PreviewOptions): ProductPreview => {
  const room = new Room();
  const roomCanvas = new RoomCanvas(room, new RoomArt(artSources), () => undefined);
  let shownProduct: CatalogueProduct | undefined;

  const showWallProduct = async (product: CatalogueProduct): Promise<void> => {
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
  const show = (product: CatalogueProduct): void => {
    shownProduct = product;
    room.clear();
    room.buildFloor(FLOOR_PLAN, WALL_STEPS_PER_TILE);
    room.decorate(NEUTRAL_APPEARANCE);
    roomCanvas.panFrom({ x: 0, y: 0 }, product.kind === 'wall' ? CAMERA_SHIFTS.wall : CAMERA_SHIFTS.floor);
    if (product.kind === 'floor') room.placeFloorFurniture(placeOnFloor(product));
    else if (product.kind === 'effect') room.addAvatar(poseAvatar(findFigure(), product.typeId));
    else if (product.kind === 'bot') room.addAvatar(poseAvatar(product.variant, 0));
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
