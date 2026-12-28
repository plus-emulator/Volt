import { type JsonObject, readNumber, readObject, readObjects, readText } from '../json-object.ts';
import { type BodyPose, poseFrame } from './body-pose.ts';

const ART_CODES_BY_ACTION: Readonly<Record<string, string>> = {
  CarryItem: 'crr',
  Move: 'wlk',
  Talk: 'spk',
  UseItem: 'drk',
  Wave: 'wav',
};

export type Dance = readonly BodyPose[];

const readFrame = ({ bodyparts }: JsonObject): BodyPose =>
  poseFrame(
    new Map(
      readObjects(bodyparts).map(({ action, dd, dx, dy, frame, id }) => [
        readText(id, ''),
        {
          artCode: ART_CODES_BY_ACTION[readText(action, '')] ?? 'std',
          frameNumber: readNumber(frame, 0),
          shiftX: readNumber(dx, 0),
          shiftY: readNumber(dy, 0),
          turn: readNumber(dd, 0),
        },
      ]),
    ),
  );

export const readDance = (description: unknown): Dance => {
  const [animation] = readObjects(readObject(description)['animations']);
  return readObjects(animation?.['frames']).flatMap((frame) =>
    Array.from({ length: Math.max(1, readNumber(frame['repeats'], 1)) }, () => readFrame(frame)),
  );
};
