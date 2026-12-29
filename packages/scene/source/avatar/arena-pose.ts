import type { ArenaPose } from '@volt/world';
import { type BodyPose, STANDING } from './body-pose.ts';

interface ArenaMotion {
  readonly artCode: string;
  readonly frames: readonly number[];
  readonly isRepeated: boolean;
}

const MOTIONS: Readonly<Record<Exclude<ArenaPose['activity'], 'standing'>, ArenaMotion>> = {
  running: { artCode: 'swrun', frames: [3, 2, 1, 0], isRepeated: true },
  throwing: { artCode: 'swthrow', frames: [0, 0, 1, 1, 1, 1, 1, 1, 0], isRepeated: false },
  making: { artCode: 'swpick', frames: [0], isRepeated: false },
  stunned: { artCode: 'swdie', frames: [2, 2, 3], isRepeated: false },
};
const FALLEN_FRAME = 3;
const FALLING_HEAD_SHIFT = { x: 10, y: 5 };
const BENT_HEAD_DROP = 3;
const LEFTWARD_DIRECTIONS = new Set([3, 4, 5, 6]);

const poseHead = (head: BodyPose['head'], activity: ArenaPose['activity'], direction: number): BodyPose['head'] => {
  if (activity === 'making') return { ...head, shiftY: BENT_HEAD_DROP };
  if (activity !== 'stunned') return head;
  const { x, y } = FALLING_HEAD_SHIFT;
  return { ...head, shiftX: LEFTWARD_DIRECTIONS.has(direction) ? x : -x, shiftY: y };
};

export const poseInArena = (
  body: BodyPose,
  { activity }: ArenaPose,
  { direction, elapsedFrames }: { readonly direction: number; readonly elapsedFrames: number },
): BodyPose => {
  if (activity === 'standing') return body;
  const { artCode, frames, isRepeated } = MOTIONS[activity];
  const step = isRepeated ? elapsedFrames % frames.length : Math.min(elapsedFrames, frames.length - 1);
  const frameNumber = frames[step] ?? 0;
  const isFallen = activity === 'stunned' && frameNumber === FALLEN_FRAME;
  return {
    ...body,
    torso: { ...STANDING, artCode, frameNumber },
    head: { ...poseHead(body.head, activity, direction), isHidden: isFallen },
  };
};
