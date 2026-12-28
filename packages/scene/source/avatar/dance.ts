import { readObject, readObjects } from '../json-object.ts';
import { type BodyPose, poseFrame } from './body-pose.ts';
import { readPosedFrames } from './posed-frame.ts';

export type Dance = readonly BodyPose[];

export const readDance = (description: unknown): Dance => {
  const [animation] = readObjects(readObject(description)['animations']);
  return readPosedFrames(animation?.['frames']).map(({ regions }) => poseFrame(regions));
};
