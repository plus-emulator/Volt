import { type FloorFurniture, PLAIN_FURNITURE } from '@volt/world';
import { mergeImages } from '../avatar/merge-images.ts';
import type { SpriteImage } from '../sprite.ts';
import { findPlayingAnimation } from './animation-queue.ts';
import { composeFurniture } from './compose-furniture.ts';
import { readStateNumber } from './furniture-animation.ts';
import type { FurnitureArt } from './furniture-art.ts';
import type { LayerPicture } from './layer-picture.ts';
import type { FurnitureLook } from './play-furniture.ts';

const FRAMES_UNTIL_SETTLED = 1_000_000;
const FIRST_TRANSITION = 100;

export const listStates = ({ animations }: FurnitureArt): readonly number[] =>
  [...new Set([0, ...animations.keys()])]
    .filter((state) => state < FIRST_TRANSITION)
    .toSorted((first, second) => first - second);

export const drawFurniture = (
  look: FurnitureLook,
  {
    rotation,
    state,
    wrapping,
    groupLook,
    picture,
    properties = PLAIN_FURNITURE.properties,
  }: Pick<FloorFurniture, 'rotation' | 'state' | 'wrapping'> & {
    readonly groupLook?: FloorFurniture['groupLook'];
    readonly picture?: LayerPicture | undefined;
    readonly properties?: FloorFurniture['properties'] | undefined;
  },
): readonly SpriteImage[] =>
  composeFurniture({
    ...look,
    kind: 'floor',
    picture,
    furniture: {
      ...PLAIN_FURNITURE,
      id: 0,
      typeId: 0,
      rotation,
      state,
      wrapping,
      groupLook,
      properties,
      position: { x: 0, y: 0, z: 0 },
    },
    lift: 0,
    animation: findPlayingAnimation(look.art, [readStateNumber(state)], FRAMES_UNTIL_SETTLED).animation,
    elapsedFrames: FRAMES_UNTIL_SETTLED,
    opacity: 1,
  })
    .toSorted((first, second) => second.depth - first.depth)
    .flatMap(({ images }) =>
      images.map((image) => ({ ...mergeImages([image]), alpha: image.alpha, blend: image.blend })),
    );
