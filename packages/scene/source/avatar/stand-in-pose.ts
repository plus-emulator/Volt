import { type Avatar, isMoving, type Posture } from '@volt/world';
import { CLOCK_FRAMES_PER_POSE, countPoses, findFrameStart } from '../animation-clock.ts';
import type { SpriteImage } from '../sprite.ts';
import { type ActionName, poseActions, type RegionPose } from './body-pose.ts';
import type { FigureArt } from './figure-art.ts';
import { findDrawnRotation } from './place-avatar.ts';
import { type PosedFrame, STILL_FRAME } from './posed-frame.ts';

export const STAND_IN_OPACITY = 150 / 255;

const POSTURE_ACTIONS: Readonly<Record<Posture, ReadonlySet<ActionName>>> = {
  stand: new Set(['stand']),
  walk: new Set(['walk']),
  sit: new Set(['sit']),
  lay: new Set(['lay']),
};
const NO_EFFECT_REGIONS: ReadonlyMap<string, RegionPose> = new Map();

export interface ShownPose {
  readonly art: FigureArt;
  readonly images: readonly SpriteImage[];
  readonly effectFrame: PosedFrame;
  readonly endsAt: number;
}

export const poseStandIn = (art: FigureArt, avatar: Avatar, now: number): ShownPose => {
  const frameNumber = countPoses(now);
  const { bodyRotation, headRotation, posture } = avatar;
  const { images } = art.pose({
    posture,
    bodyDirection: findDrawnRotation(bodyRotation, avatar),
    headDirection: findDrawnRotation(posture === 'lay' ? bodyRotation : headRotation, avatar),
    body: poseActions({ actions: POSTURE_ACTIONS[posture], frameNumber, effectRegions: NO_EFFECT_REGIONS }),
    effect: undefined,
    isSilhouette: false,
  });
  return {
    art,
    images,
    effectFrame: STILL_FRAME,
    endsAt: isMoving(avatar, now)
      ? findFrameStart((frameNumber + 1) * CLOCK_FRAMES_PER_POSE)
      : Number.POSITIVE_INFINITY,
  };
};
