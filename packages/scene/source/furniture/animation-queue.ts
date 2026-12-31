import type { FloorFurniture } from '@volt/world';
import {
  type Animation,
  findNextChange,
  findTransitions,
  measureAnimation,
  readStateNumber,
} from './furniture-animation.ts';
import type { FurnitureArt } from './furniture-art.ts';

interface Spin {
  readonly spinningState: number;
  readonly start: readonly number[];
  readonly slowDown: (result: number, rotation: number) => readonly number[];
  readonly rest: (result: number) => number;
}

export interface PlayingAnimation {
  readonly position: number;
  readonly animation: Animation | undefined;
  readonly elapsedFrames: number;
  readonly nextChange: number;
}

const ROLLING_ANIMATION = 2;
const ROLLING_FRAMES = 15;
const FIRST_ANIMATION = 0;
const RANDOMIZER_OFF = 30;
const RANDOMIZER_LEFT_ROTATION = 2;
const RANDOMIZER_LEFT_STOP = 5;
const START_AND_SPIN = [31, 32];

const SPINS: Readonly<Record<string, Spin>> = {
  furniture_habbowheel: {
    spinningState: -1,
    start: START_AND_SPIN,
    slowDown: (result) => [10 + result, 20 + result, result],
    rest: (result) => result,
  },
  furniture_val_randomizer: {
    spinningState: 0,
    start: START_AND_SPIN,
    slowDown: (result, rotation) => {
      const stop = rotation === RANDOMIZER_LEFT_ROTATION ? RANDOMIZER_LEFT_STOP : result;
      return [20 + stop, 10 + stop, RANDOMIZER_OFF];
    },
    rest: () => RANDOMIZER_OFF,
  },
  furniture_bottle: {
    spinningState: -1,
    start: [-1],
    slowDown: (result) => [20, 9 + result, result],
    rest: (result) => result,
  },
};
const STILL_VISUALIZATIONS = new Set(['furniture_counter_clock', 'furniture_water_area']);

const planSpin = (
  { rest, slowDown, spinningState, start }: Spin,
  { rotation, state }: FloorFurniture,
  oldState: number | undefined,
): readonly number[] => {
  const result = readStateNumber(state);
  if (result === spinningState) return start;
  return oldState === spinningState ? slowDown(result, rotation) : [rest(result)];
};

const planTransition = (
  { animations }: FurnitureArt,
  oldState: number | undefined,
  newState: number,
): readonly number[] => {
  const transition =
    oldState === undefined || oldState === newState
      ? undefined
      : findTransitions(oldState, newState).find((animationNumber) => animations.has(animationNumber));
  return transition === undefined ? [newState] : [transition, newState];
};

export const planAnimations = (
  art: FurnitureArt,
  furniture: FloorFurniture,
  previous: FloorFurniture | undefined,
): readonly number[] => {
  if (STILL_VISUALIZATIONS.has(art.visualization)) return [FIRST_ANIMATION];
  const oldState = previous && readStateNumber(previous.state);
  const spin = SPINS[art.visualization];
  return spin ? planSpin(spin, furniture, oldState) : planTransition(art, oldState, readStateNumber(furniture.state));
};

export const findPlayingAnimation = (
  { animations }: FurnitureArt,
  queue: readonly number[],
  elapsedFrames: number,
): PlayingAnimation => {
  let start = 0;
  for (const [position, animationNumber] of queue.entries()) {
    const animation = animations.get(animationNumber) ?? animations.get(FIRST_ANIMATION);
    const isLast = position === queue.length - 1;
    const end = isLast ? Number.POSITIVE_INFINITY : start + measureAnimation(animation);
    if (elapsedFrames < end) {
      const frames = elapsedFrames - start;
      return {
        position,
        animation,
        elapsedFrames: frames,
        nextChange: Math.min(end, start + findNextChange(animation, frames)),
      };
    }
    start = end;
  }
  return { position: queue.length, animation: undefined, elapsedFrames, nextChange: Number.POSITIVE_INFINITY };
};

export const listCurrentAnimations = (
  { rolledAt }: FloorFurniture,
  queue: readonly number[],
  elapsedFrames: number,
): readonly number[] => (rolledAt !== undefined && elapsedFrames < ROLLING_FRAMES ? [ROLLING_ANIMATION] : queue);
