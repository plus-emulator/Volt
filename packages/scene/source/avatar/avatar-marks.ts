import type { Avatar } from '@volt/world';
import type { SpriteImage } from '../sprite.ts';
import { type ArtBundle, readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';

const MARK_BUNDLE = 'marks';
const TYPING_PLACE = { offsetX: 14, offsetY: -83 };
const HEAD_SIDE_HEIGHT = -70;
const LAYING_DROP = 45;
const RIGHT_FACING = new Set([3, 4, 5, 6]);
const SIDE_ON = new Set([2, 6]);
const NAP_FRAME_MILLISECONDS = 2000;
const HEART_DELAY = 300;
const HEART_FADE_MILLISECONDS = 420;
const HEART_RISE_MILLISECONDS = 840;
const HEART_RISE = 40;
const HEART_EASING = 0.9;

export type AvatarMarks = ReadonlyMap<string, SpriteAsset>;

export const readAvatarMarks = (bundle: ArtBundle): AvatarMarks => readSpriteAssets(MARK_BUNDLE, bundle);

const limitShare = (share: number): number => Math.min(1, Math.max(0, share));

const placeBesideHead = (direction: number): number => (RIGHT_FACING.has(direction) ? 22 : -30);

export const findNapChange = (now: number): number =>
  (Math.floor(now / NAP_FRAME_MILLISECONDS) + 1) * NAP_FRAME_MILLISECONDS;

const placeMark = (
  asset: SpriteAsset | undefined,
  placement: Pick<SpriteImage, 'offsetX' | 'offsetY'> & Partial<SpriteImage>,
): readonly SpriteImage[] => (asset ? [{ ...asset, tint: 0xffffff, alpha: 1, blend: 'normal', ...placement }] : []);

export const placeTypingMark = (marks: AvatarMarks): readonly SpriteImage[] =>
  placeMark(marks.get('typing'), TYPING_PLACE);

export const placeNapMark = (
  marks: AvatarMarks,
  { bodyRotation, posture }: Avatar,
  now: number,
): readonly SpriteImage[] => {
  const side = RIGHT_FACING.has(bodyRotation) ? 'right' : 'left';
  const frame = (Math.floor(now / NAP_FRAME_MILLISECONDS) % 2) + 1;
  return placeMark(marks.get(`nap_${side}_${frame}`), {
    offsetX: placeBesideHead(bodyRotation),
    offsetY: HEAD_SIDE_HEIGHT + (posture === 'lay' ? LAYING_DROP : 0),
  });
};

export const placeHeart = (marks: AvatarMarks, direction: number, elapsed: number): readonly SpriteImage[] => {
  const shown = limitShare((elapsed - HEART_DELAY) / HEART_FADE_MILLISECONDS) ** HEART_EASING;
  const risen = limitShare((elapsed - HEART_DELAY - HEART_FADE_MILLISECONDS) / HEART_RISE_MILLISECONDS) ** HEART_EASING;
  return placeMark(marks.get('heart'), {
    offsetX: SIDE_ON.has(direction) ? -3 : placeBesideHead(direction),
    offsetY: Math.round(HEAD_SIDE_HEIGHT - risen * HEART_RISE),
    alpha: shown * (1 - risen),
  });
};
