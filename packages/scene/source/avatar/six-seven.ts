import { type BodyPose, type RegionPose, poseFrame, STANDING } from './body-pose.ts';

const RAISED_HAND_ART = 'crr';
const ARM_HEIGHTS = [
  { left: 0, right: 1 },
  { left: 1, right: 0 },
  { left: 0, right: -1 },
  { left: -1, right: 0 },
];

const raiseArm = (shiftX: number, shiftY: number): RegionPose => ({
  ...STANDING,
  artCode: RAISED_HAND_ART,
  shiftX,
  shiftY,
});

const SIX_SEVEN: readonly BodyPose[] = ARM_HEIGHTS.map(({ left, right }, step) =>
  poseFrame(
    new Map([
      ['leftarm', raiseArm(-1, left)],
      ['rightarm', raiseArm(1, right)],
      ['head', { ...STANDING, shiftY: step % 2 }],
    ]),
  ),
);

export const poseSixSeven = (frameNumber: number): BodyPose | undefined => SIX_SEVEN[frameNumber % SIX_SEVEN.length];
