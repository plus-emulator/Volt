import { type FurnitureReference, isMoving, locate, type Posture } from '@volt/world';
import { alignToPose, findFrameStart, readClockFrame } from '../animation-clock.ts';
import type { Sprite } from '../sprite.ts';
import { findPlayingAnimation, listCurrentAnimations } from './animation-queue.ts';
import { findNextFloat } from './chest-contents.ts';
import { composeFurniture, type PositionedFurniture } from './compose-furniture.ts';
import type { FurnitureArt } from './furniture-art.ts';
import type { LayerPicture } from './layer-picture.ts';

export interface FurnitureLook {
  readonly art: FurnitureArt;
  readonly colorNumber: number;
  readonly posture: Posture | undefined;
}

export interface LookedFurniture {
  readonly furniture: PositionedFurniture;
  readonly look: FurnitureLook;
  readonly picture: LayerPicture | undefined;
  readonly animations: readonly number[];
  readonly animationStart: number | undefined;
}

export interface PlacedFurniture extends LookedFurniture {
  readonly sprites: readonly Sprite[];
  readonly nextChangeAt: number;
}

interface PlayOptions {
  readonly kind: FurnitureReference['kind'];
  readonly opacity: number;
  readonly now: number;
  readonly shownSprites: readonly Sprite[];
}

export const playFurniture = (
  { animations, animationStart, furniture, look, picture }: LookedFurniture,
  { kind, now, opacity, shownSprites }: PlayOptions,
): PlacedFurniture => {
  const clockFrame = readClockFrame(now);
  const startFrame = animationStart ?? alignToPose(clockFrame);
  const elapsedFrames = clockFrame - startFrame;
  const queue = listCurrentAnimations(furniture, animations, elapsedFrames);
  const { animation, elapsedFrames: playedFrames, nextChange } = findPlayingAnimation(look.art, queue, elapsedFrames);
  const shownFurniture = furniture.step ? { ...furniture, position: locate(furniture, now) } : furniture;
  const nextFrame = Math.min(nextChange, findNextFloat(look.art, picture, elapsedFrames));
  const pose = { ...look, kind, furniture: shownFurniture, picture, animation, elapsedFrames: playedFrames, opacity };
  return {
    furniture,
    look,
    picture,
    animations,
    animationStart: startFrame,
    sprites: composeFurniture(pose, furniture.step ? [] : shownSprites),
    nextChangeAt: isMoving(furniture, now) ? now : findFrameStart(startFrame + nextFrame),
  };
};
