import type { StagedProduct } from '@volt/interface';
import {
  type Avatar,
  type FloorFurniture,
  type GroupLook,
  PLAIN_FURNITURE,
  type Position,
  readColorVariant,
  type RoomAppearance,
  type WallFurniture,
} from '@volt/world';
import type { FurnitureNames } from '../hotel-files/furniture-names.ts';
import { poseAvatar } from '../room-view/pose-avatar.ts';

export const SHOWN_ID = 1;
export const STAGE_CENTER: Position = { x: 1, y: 1, z: 0 };
export const NEUTRAL_APPEARANCE = { floor: '110', wallpaper: '99999', landscape: '1.1' };
export const DECORATED_APPEARANCE = { floor: '101', wallpaper: '101', landscape: '1.1' };
const FRONT_ROTATION = 2;
const WINDOW_CLASS = 'window_double_default';
const LEFT_SPOT: WallFurniture['spot'] = { side: 'left', x: -1, y: 1, stepsAcross: 6, stepsDown: 71 };
const RIGHT_SPOT: WallFurniture['spot'] = { side: 'right', x: 1, y: -1, stepsAcross: 26, stepsDown: 71 };

export type Decoration = keyof typeof NEUTRAL_APPEARANCE & keyof RoomAppearance;

const DECORATIONS: Readonly<Record<string, Decoration>> = {
  floor: 'floor',
  wallpaper: 'wallpaper',
  landscape: 'landscape',
};

export const placeOnFloor = ({ typeId, variant }: StagedProduct, groupLook: GroupLook | undefined): FloorFurniture => ({
  ...PLAIN_FURNITURE,
  id: SHOWN_ID,
  typeId,
  state: variant,
  properties: readColorVariant(variant),
  texts: ['', variant],
  rotation: FRONT_ROTATION,
  position: STAGE_CENTER,
  groupLook,
});

export const hangOnWall = (typeId: number, state: string): WallFurniture => ({
  id: SHOWN_ID,
  typeId,
  ownerId: PLAIN_FURNITURE.ownerId,
  rental: PLAIN_FURNITURE.rental,
  usableBy: PLAIN_FURNITURE.usableBy,
  state,
  spot: LEFT_SPOT,
});

export const hangOnOtherWall = (furniture: WallFurniture): WallFurniture => ({
  ...furniture,
  spot: furniture.spot.side === 'left' ? RIGHT_SPOT : LEFT_SPOT,
});

export const placePet = ({ variant }: StagedProduct): Avatar => ({
  ...poseAvatar({ kind: 'pet', figure: variant }),
  roomIndex: SHOWN_ID,
  position: STAGE_CENTER,
});

export const findDecoration = ({ wall }: FurnitureNames, typeId: number): Decoration | undefined =>
  DECORATIONS[wall.get(typeId)?.className ?? ''];

export const findWindow = ({ wall }: FurnitureNames): number | undefined =>
  wall.entries().find(([, { className }]) => className === WINDOW_CLASS)?.[0];
