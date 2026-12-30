import { type Avatar, isMoving, type Posture } from '@volt/world';
import { CLOCK_FRAMES_PER_POSE, countPoses, findFrameStart } from '../animation-clock.ts';
import type { SpriteImage } from '../sprite.ts';
import { type ActionName, poseActions, type RegionPose } from './body-pose.ts';
import { BLOCKED_SILHOUETTE, STAND_IN_SILHOUETTE } from './effect-colors.ts';
import type { FigureArt } from './figure-art.ts';
import { findDrawnRotation } from './place-avatar.ts';
import { type PosedFrame, STILL_FRAME } from './posed-frame.ts';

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
  readonly isSilhouette: boolean;
}

export const poseSilhouette = (art: FigureArt, avatar: Avatar, now: number): ShownPose => {
  const frameNumber = countPoses(now);
  const { bodyRotation, headRotation, posture } = avatar;
  const { images } = art.pose({
    posture,
    bodyDirection: findDrawnRotation(bodyRotation, avatar),
    headDirection: findDrawnRotation(posture === 'lay' ? bodyRotation : headRotation, avatar),
    body: poseActions({ actions: POSTURE_ACTIONS[posture], frameNumber, effectRegions: NO_EFFECT_REGIONS }),
    effect: undefined,
    silhouette: avatar.isBlocked ? BLOCKED_SILHOUETTE : STAND_IN_SILHOUETTE,
  });
  return {
    art,
    images,
    effectFrame: STILL_FRAME,
    isSilhouette: true,
    endsAt: isMoving(avatar, now)
      ? findFrameStart((frameNumber + 1) * CLOCK_FRAMES_PER_POSE)
      : Number.POSITIVE_INFINITY,
  };
};
