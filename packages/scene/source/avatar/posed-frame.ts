import { type JsonObject, readNumber, readObjects, readText } from '../json-object.ts';
import { type RegionPose, STANDING } from './body-pose.ts';

const NO_POSES: ReadonlyMap<string, RegionPose> = new Map();

const ART_CODES_BY_ACTION: Readonly<Record<string, string>> = {
  CarryItem: 'crr',
  Move: 'wlk',
  Sit: 'sit',
  Talk: 'spk',
  UseItem: 'drk',
  Wave: 'wav',
};

export interface PosedFrame {
  readonly regions: ReadonlyMap<string, RegionPose>;
  readonly sprites: ReadonlyMap<string, RegionPose>;
}

export const STILL_FRAME: PosedFrame = { regions: NO_POSES, sprites: NO_POSES };

const readPose = ({ action, base, dd, dx, dy, frame, items }: JsonObject): RegionPose => ({
  artCode: ART_CODES_BY_ACTION[readText(action, '')] ?? STANDING.artCode,
  frameNumber: readNumber(frame, 0),
  shiftX: readNumber(dx, 0),
  shiftY: readNumber(dy, 0),
  turn: readNumber(dd, 0),
  isHidden: false,
  partId: readText(base, ''),
  replacedParts: new Map(readObjects(items).map((item) => [readText(item['id'], ''), readText(item['base'], '')])),
});

const readPoses = (entries: unknown): ReadonlyMap<string, RegionPose> =>
  new Map(readObjects(entries).map((entry) => [readText(entry['id'], '').toLowerCase(), readPose(entry)]));

const readFrame = ({ bodyparts, fxs }: JsonObject, regionsByAddition: ReadonlyMap<string, string>): PosedFrame => {
  const sprites = readPoses(fxs);
  const additionPoses = [...sprites].flatMap(([id, pose]) => {
    const region = regionsByAddition.get(id);
    return region ? [[region, pose] as const] : [];
  });
  return { sprites, regions: new Map([...additionPoses, ...readPoses(bodyparts)]) };
};

export const readPosedFrames = (
  frames: unknown,
  regionsByAddition: ReadonlyMap<string, string> = new Map(),
): readonly PosedFrame[] =>
  readObjects(frames).flatMap((frame) => {
    const posedFrame = readFrame(frame, regionsByAddition);
    return Array.from({ length: Math.max(1, readNumber(frame['repeats'], 1)) }, () => posedFrame);
  });
