import { readMoodLight } from '@volt/world';
import { type JsonObject, mapNumberedEntries, readNumber, readObject, readObjects } from '../json-object.ts';

interface Shift {
  readonly x: number;
  readonly y: number;
}

export interface AnimationFrame extends Shift {
  readonly frameNumber: number;
}

interface DirectedFrame extends AnimationFrame {
  readonly shifts: ReadonlyMap<number, Shift>;
}

export interface LayerAnimation {
  readonly frames: readonly DirectedFrame[];
  readonly loopCount: number;
  readonly frameRepeat: number;
}

export type Animation = ReadonlyMap<number, LayerAnimation>;

const TRANSITION_TO = 1_000_000;
const TRANSITION_FROM = 2_000_000;
const FIRST_FRAME: AnimationFrame = { frameNumber: 0, x: 0, y: 0 };

const readShift = ({ x, y }: JsonObject): Shift => ({ x: readNumber(x, 0), y: readNumber(y, 0) });

const readFrame = (frame: JsonObject): DirectedFrame => ({
  ...readShift(frame),
  frameNumber: readNumber(frame['id'], 0),
  shifts: mapNumberedEntries(frame['offsets'], readShift),
});

const readSequence = ({ frames, loopCount }: JsonObject): readonly DirectedFrame[] => {
  const sequence = readObjects(frames).map(readFrame);
  return Array.from({ length: Math.max(1, readNumber(loopCount, 1)) }, () => sequence).flat();
};

const readLayerAnimation = ({ frameRepeat, frameSequences, loopCount }: JsonObject): LayerAnimation => ({
  frames: readObjects(frameSequences).flatMap(readSequence),
  loopCount: Math.max(0, readNumber(loopCount, 1)),
  frameRepeat: Math.max(1, readNumber(frameRepeat, 1)),
});

export const findTransitions = (oldState: number, newState: number): readonly number[] => [
  TRANSITION_FROM + oldState,
  TRANSITION_TO + newState,
];

export const readStateNumber = (state: string): number => {
  const moodLight = readMoodLight(state);
  return moodLight ? Number(moodLight.isOn) : Number.parseInt(state, 10) || 0;
};

const readAnimationNumber = (name: string, { transitionFrom, transitionTo }: JsonObject): number => {
  if (typeof transitionFrom === 'number') return TRANSITION_FROM + transitionFrom;
  return typeof transitionTo === 'number' ? TRANSITION_TO + transitionTo : Number.parseInt(name, 10);
};

export const readAnimations = (animations: unknown): ReadonlyMap<number, Animation> =>
  new Map(
    Object.entries(readObject(animations)).map(([name, value]) => {
      const entry = readObject(value);
      return [readAnimationNumber(name, entry), mapNumberedEntries(entry['layers'], readLayerAnimation)];
    }),
  );

export const measureAnimation = (animation: Animation | undefined): number =>
  Math.max(
    0,
    ...(animation?.values() ?? []).map(({ frameRepeat, frames, loopCount }) =>
      frames.length > 1 ? frames.length * frameRepeat * Math.max(1, loopCount) : 0,
    ),
  );

export const findAnimationFrame = (
  layer: LayerAnimation | undefined,
  elapsedFrames: number,
  direction: number,
): AnimationFrame => {
  if (!layer) return FIRST_FRAME;
  const { frameRepeat, frames, loopCount } = layer;
  const position = Math.floor(elapsedFrames / frameRepeat);
  const isFinished = loopCount > 0 && position >= frames.length * loopCount;
  const frame = frames[isFinished ? frames.length - 1 : position % frames.length];
  return frame ? { ...frame, ...frame.shifts.get(direction) } : FIRST_FRAME;
};

const findNextLayerChange = ({ frameRepeat, frames, loopCount }: LayerAnimation, elapsedFrames: number): number => {
  if (frames.length < 2) return Number.POSITIVE_INFINITY;
  const position = Math.floor(elapsedFrames / frameRepeat) + 1;
  const isFinished = loopCount > 0 && position >= frames.length * loopCount;
  return isFinished ? Number.POSITIVE_INFINITY : position * frameRepeat;
};

export const findNextChange = (animation: Animation | undefined, elapsedFrames: number): number =>
  animation
    ? Math.min(...animation.values().map((layer) => findNextLayerChange(layer, elapsedFrames)))
    : Number.POSITIVE_INFINITY;
