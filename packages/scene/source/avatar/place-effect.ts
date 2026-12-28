import type { Point } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import type { AvatarEffect, EffectSprite } from './avatar-effect.ts';
import { STANDING } from './body-pose.ts';
import type { PosedFrame } from './posed-frame.ts';

const AVATAR_SPRITE = 'avatar';
const DIRECTION_COUNT = 8;
const HALF_CANVAS = 32;
const DEPTH_PER_LAYER = 0.004;
const NO_SHIFT = { x: 0, y: 0, z: 0 };

export interface EffectScene {
  readonly frame: PosedFrame;
  readonly direction: number;
  readonly groundShift: number;
  readonly body: Sprite;
}

const findShift = ({ id, shifts }: EffectSprite, { direction, frame }: EffectScene): Point => {
  const { x, y } = shifts.get(direction) ?? NO_SHIFT;
  const { shiftX, shiftY } = frame.sprites.get(id) ?? STANDING;
  return { x: x + shiftX, y: y + shiftY };
};

const placeSprite = (effect: AvatarEffect, sprite: EffectSprite, scene: EffectScene): readonly Sprite[] => {
  const { body, direction, frame, groundShift } = scene;
  const { frameNumber, turn } = frame.sprites.get(sprite.id) ?? STANDING;
  const facing = ((sprite.hasDirections ? direction : 0) + turn + DIRECTION_COUNT) % DIRECTION_COUNT;
  const asset = effect.assets.get(`h_${sprite.artName}_${facing}_${frameNumber}`);
  if (!asset) return [];
  const shift = findShift(sprite, scene);
  return [
    {
      x: body.x + shift.x - HALF_CANVAS,
      y: body.y + shift.y + (sprite.isGrounded ? groundShift : 0),
      depth: body.depth - (sprite.shifts.get(direction) ?? NO_SHIFT).z * DEPTH_PER_LAYER,
      images: [{ ...asset, tint: 0xffffff, alpha: 1, blend: sprite.isGlowing ? 'add' : 'normal' }],
      owner: undefined,
    },
  ];
};

export const placeEffect = (effect: AvatarEffect, scene: EffectScene): readonly Sprite[] => {
  const avatarSprite = effect.sprites.find(({ id }) => id === AVATAR_SPRITE);
  const { x, y } = avatarSprite ? findShift(avatarSprite, scene) : { x: 0, y: 0 };
  return [
    { ...scene.body, x: scene.body.x + x, y: scene.body.y + y },
    ...effect.sprites.filter(({ id }) => id !== AVATAR_SPRITE).flatMap((sprite) => placeSprite(effect, sprite, scene)),
  ];
};
