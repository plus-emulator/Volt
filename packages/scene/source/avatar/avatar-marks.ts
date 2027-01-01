import type { Avatar } from '@volt/world';
import type { Point } from '../projection.ts';
import type { SpriteImage } from '../sprite.ts';
import { type ArtBundle, readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';
import type { TimedExpression } from './avatar-mood.ts';
import { shiftMark, STANDARD_LAYING_DROP } from './place-avatar.ts';

const TYPING_PLACE = { offsetX: 14, offsetY: -83 };
const HEAD_SIDE_HEIGHT = -70;
const NAP_LAYING_DROP = 45;
const RIGHT_FACING = new Set([0, 1, 2, 3]);
const DEPTH_ALIGNED = new Set([3, 7]);
const NAP_FRAME_MILLISECONDS = 2000;
const HEART_DELAY = 300;
const HEART_FADE_MILLISECONDS = 420;
const HEART_RISE_MILLISECONDS = 840;
const HEART_RISE = 40;
const HEART_EASING = 0.9;

export type AvatarMarks = ReadonlyMap<string, SpriteAsset>;

export const readAvatarMarks = (bundle: ArtBundle): AvatarMarks => readSpriteAssets(bundle);

const limitShare = (share: number): number => Math.min(1, Math.max(0, share));

const placeBesideHead = (direction: number): number => (RIGHT_FACING.has(direction) ? 22 : -30);

export const findNapChange = (now: number): number =>
  (Math.floor(now / NAP_FRAME_MILLISECONDS) + 1) * NAP_FRAME_MILLISECONDS;

const placeMark = (
  asset: SpriteAsset | undefined,
  shift: Point,
  placement: Pick<SpriteImage, 'offsetX' | 'offsetY'> & Partial<SpriteImage>,
): readonly SpriteImage[] => {
  if (!asset) return [];
  const offsetX = placement.offsetX + shift.x;
  const offsetY = placement.offsetY + shift.y;
  return [{ ...asset, tint: 0xffffff, alpha: 1, blend: 'normal', ...placement, offsetX, offsetY }];
};

const placeTypingMark = (marks: AvatarMarks, avatar: Avatar): readonly SpriteImage[] =>
  placeMark(marks.get('typing'), shiftMark(avatar, STANDARD_LAYING_DROP), TYPING_PLACE);

const placeNapMark = (marks: AvatarMarks, avatar: Avatar, now: number): readonly SpriteImage[] => {
  const { bodyRotation } = avatar;
  const side = RIGHT_FACING.has(bodyRotation) ? 'right' : 'left';
  const frame = (Math.floor(now / NAP_FRAME_MILLISECONDS) % 2) + 1;
  return placeMark(marks.get(`nap_${side}_${frame}`), shiftMark(avatar, NAP_LAYING_DROP), {
    offsetX: placeBesideHead(bodyRotation),
    offsetY: HEAD_SIDE_HEIGHT,
  });
};

const placeHeart = (marks: AvatarMarks, avatar: Avatar, elapsed: number): readonly SpriteImage[] => {
  const { bodyRotation: direction } = avatar;
  const shown = limitShare((elapsed - HEART_DELAY) / HEART_FADE_MILLISECONDS) ** HEART_EASING;
  const risen = limitShare((elapsed - HEART_DELAY - HEART_FADE_MILLISECONDS) / HEART_RISE_MILLISECONDS) ** HEART_EASING;
  return placeMark(marks.get('heart'), shiftMark(avatar, STANDARD_LAYING_DROP), {
    offsetX: DEPTH_ALIGNED.has(direction) ? -3 : placeBesideHead(direction),
    offsetY: Math.round(HEAD_SIDE_HEIGHT - risen * HEART_RISE),
    alpha: shown * (1 - risen),
  });
};

interface MarkedMoment {
  readonly avatar: Avatar;
  readonly expression: TimedExpression | undefined;
  readonly habbicon: readonly SpriteImage[];
  readonly now: number;
}

export const addMarks = (
  images: readonly SpriteImage[],
  marks: AvatarMarks,
  { avatar, expression, habbicon, now }: MarkedMoment,
): readonly SpriteImage[] => {
  const placed = [
    ...(avatar.isTyping ? placeTypingMark(marks, avatar) : []),
    ...(avatar.isAsleep ? placeNapMark(marks, avatar, now) : []),
    ...habbicon,
    ...(expression?.name === 'kiss' ? placeHeart(marks, avatar, now - expression.startedAt) : []),
  ];
  return placed.length > 0 ? [...images, ...placed] : images;
};
