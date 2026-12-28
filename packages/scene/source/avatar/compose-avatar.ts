import type { Avatar, Position } from '@volt/world';
import { DEPTH_PER_TILE, measureDepth, projectPosition } from '../projection.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';
import type { FigurePose } from './figure-art.ts';

const AVATAR_DEPTH = -0.01 * DEPTH_PER_TILE;
const LAYING_DEPTH = -1.309 * DEPTH_PER_TILE;
const SEAT_DROP = 32;
const NO_SHIFT = { x: 0, y: 0 };
const LAYING_SHIFTS: Readonly<Record<number, { readonly x: number; readonly y: number }>> = {
  2: { x: 22, y: 17 },
  4: { x: -17, y: 17 },
};
const POSTURE_ART = { stand: 'std', walk: 'wlk', sit: 'sit', lay: 'lay' } as const;
const HEAD_ART = { stand: 'std', walk: 'wlk', sit: 'std', lay: 'lay' } as const;
const GESTURE_ART = ['', 'sml', 'agr', 'srp', 'sad'];

export interface Expression {
  readonly isSpeaking: boolean;
  readonly gesture: number;
}

const chooseHeadArt = ({ posture }: Avatar, { gesture, isSpeaking }: Expression): string => {
  if (posture === 'lay') return HEAD_ART.lay;
  if (isSpeaking) return 'spk';
  return GESTURE_ART[gesture] || HEAD_ART[posture];
};

export const poseAvatar = (avatar: Avatar, expression: Expression): FigurePose => {
  const { bodyRotation, headRotation, posture } = avatar;
  const limbArt = POSTURE_ART[posture];
  return {
    posture,
    bodyDirection: bodyRotation,
    headDirection: posture === 'lay' ? bodyRotation : headRotation,
    artCodes: {
      torso: limbArt,
      leftArm: limbArt,
      rightArm: limbArt,
      leftItem: limbArt,
      rightItem: limbArt,
      head: chooseHeadArt(avatar, expression),
    },
  };
};

export const placeAvatar = (avatar: Avatar, position: Position, images: readonly SpriteImage[]): Sprite => {
  const { bodyRotation, posture, postureHeight, roomIndex } = avatar;
  const point = projectPosition({ ...position, z: position.z + postureHeight });
  const shift = (posture === 'lay' && LAYING_SHIFTS[bodyRotation]) || NO_SHIFT;
  const isLow = posture === 'sit' || posture === 'lay';
  return {
    x: Math.round(point.x) + shift.x,
    y: Math.round(point.y) + shift.y + (isLow ? SEAT_DROP : 0),
    depth: measureDepth(position) + (posture === 'lay' ? LAYING_DEPTH : AVATAR_DEPTH),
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
