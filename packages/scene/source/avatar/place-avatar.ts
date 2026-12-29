import { type Avatar, isRiding, type Position } from '@volt/world';
import { DEPTH_PER_TILE, HEIGHT_UNIT, measureDepth, projectPosition } from '../projection.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';

export const AVATAR_DEPTH = -0.01 * DEPTH_PER_TILE;
const LAYING_DEPTH = -1.309 * DEPTH_PER_TILE;
const SEAT_DROP = 32;
const HORSE_HEIGHT = 1;
const NO_SHIFT = { x: 0, y: 0 };
const LAYING_SHIFTS: Readonly<Record<number, { readonly x: number; readonly y: number }>> = {
  2: { x: 22, y: 17 },
  4: { x: -17, y: 17 },
};

const isLow = ({ posture }: Avatar): boolean => posture === 'sit' || posture === 'lay';

export const findGroundShift = (avatar: Avatar): number =>
  avatar.postureHeight * HEIGHT_UNIT - (isLow(avatar) ? SEAT_DROP : 0);

const measureAvatarDepth = (avatar: Avatar, position: Position): number => {
  const ground = isRiding(avatar) ? { ...position, z: position.z - HORSE_HEIGHT } : position;
  return measureDepth(ground) + (avatar.posture === 'lay' ? LAYING_DEPTH : AVATAR_DEPTH);
};

export const placeAvatar = (avatar: Avatar, position: Position, images: readonly SpriteImage[]): Sprite => {
  const { bodyRotation, posture, postureHeight, roomIndex } = avatar;
  const point = projectPosition({ ...position, z: position.z + postureHeight });
  const shift = (posture === 'lay' && LAYING_SHIFTS[bodyRotation]) || NO_SHIFT;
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
