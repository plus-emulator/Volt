import { type Avatar, isRiding, type Position } from '@volt/world';
import { DEPTH_PER_TILE, HEIGHT_UNIT, measureDepth, type Point, projectPosition } from '../projection.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';

export const AVATAR_DEPTH = -0.01 * DEPTH_PER_TILE;
const LAYING_DEPTH = -1.309 * DEPTH_PER_TILE;
const SEAT_DROP = 32;
export const STANDARD_LAYING_DROP = 64;
const HORSE_HEIGHT = 1;
const FRAME_HEIGHT = 120;
const LAYING_FRAME_HEIGHT = 70;
const SPACE_OVER_FIGURE = 28;
const NO_SHIFT = { x: 0, y: 0 };
const LAYING_SHIFTS: Readonly<Record<number, Point>> = {
  2: { x: 22, y: 17 },
  4: { x: -17, y: 17 },
};

export const findDrawnRotation = (rotation: number, { posture }: Avatar): number =>
  posture === 'lay' && rotation === 0 ? 4 : rotation;

const findLayingShift = (avatar: Avatar): Point =>
  (avatar.posture === 'lay' && LAYING_SHIFTS[findDrawnRotation(avatar.bodyRotation, avatar)]) || NO_SHIFT;

export const shiftMark = (avatar: Avatar, layingDrop: number): Point => {
  if (avatar.posture !== 'lay') return NO_SHIFT;
  const { x, y } = findLayingShift(avatar);
  return { x: -x, y: layingDrop - SEAT_DROP - y };
};

const isLow = ({ posture }: Avatar): boolean => posture === 'sit' || posture === 'lay';

export const findGroundShift = (avatar: Avatar): number =>
  avatar.postureHeight * HEIGHT_UNIT - (isLow(avatar) ? SEAT_DROP : 0);

export type AvatarTop = 'figure' | 'frame';

export const measureAvatarHeight = (avatar: Avatar, top: AvatarTop): number => {
  const frameHeight = avatar.posture === 'lay' ? LAYING_FRAME_HEIGHT : FRAME_HEIGHT;
  return frameHeight + findGroundShift(avatar) - (top === 'figure' ? SPACE_OVER_FIGURE : 0);
};

const measureAvatarDepth = (avatar: Avatar, position: Position): number => {
  const ground = isRiding(avatar) ? { ...position, z: position.z - HORSE_HEIGHT } : position;
  return measureDepth(ground) + (avatar.posture === 'lay' ? LAYING_DEPTH : AVATAR_DEPTH);
};

export const placeAvatar = (avatar: Avatar, position: Position, images: readonly SpriteImage[]): Sprite => {
  const { postureHeight, roomIndex } = avatar;
  const point = projectPosition({ ...position, z: position.z + postureHeight });
  const shift = findLayingShift(avatar);
  return {
    x: Math.round(point.x) + shift.x,
    y: Math.round(point.y) + shift.y + (isLow(avatar) ? SEAT_DROP : 0),
    depth: measureAvatarDepth(avatar, position),
    images,
    owner: { kind: 'avatar', roomIndex },
  };
};

export const placeShadow = (position: Position, image: SpriteImage): Sprite => {
  const { x, y } = projectPosition(position);
  return {
    x: Math.round(x),
    y: Math.round(y),
    depth: measureDepth(position) + DEPTH_PER_TILE,
    images: [image],
    owner: undefined,
  };
};
