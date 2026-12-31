import type { SpriteImage } from '../sprite.ts';
import type { AvatarEffect } from './avatar-effect.ts';
import { poseFrame } from './body-pose.ts';
import type { FigureArt } from './figure-art.ts';
import { mergeImages } from './merge-images.ts';
import { placeEffect } from './place-effect.ts';
import { STILL_FRAME } from './posed-frame.ts';

const DIRECTION_COUNT = 8;

export const drawEffectWearer = (
  figure: FigureArt,
  effect: AvatarEffect,
  shownDirection: number,
): readonly SpriteImage[] => {
  const frame = effect.frames[0] ?? STILL_FRAME;
  const direction = (shownDirection + effect.turn) % DIRECTION_COUNT;
  const { images } = figure.pose({
    posture: 'stand',
    bodyDirection: direction,
    headDirection: direction,
    body: poseFrame(frame.regions),
    effect,
    isSilhouette: false,
  });
  const body = { x: 0, y: 0, depth: 0, images, owner: undefined };
  return placeEffect(effect, { body, direction, frame, groundShift: 0 })
    .toSorted((first, second) => second.depth - first.depth)
    .flatMap((sprite) =>
      sprite.images.map((image) => ({
        ...mergeImages([{ ...image, offsetX: image.offsetX + sprite.x, offsetY: image.offsetY + sprite.y }]),
        alpha: image.alpha,
        blend: image.blend,
      })),
    );
};
