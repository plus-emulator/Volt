import { divide } from './whole-numbers.ts';

const FULL_TURN = 360;
const HALF_TURN = 180;
const QUARTER_TURN = 90;
const EIGHTH_TURN = 45;
const ROTATION_MASK = 7;
const NEAREST_ROTATION_SHIFT = 22;
const RATIO_STEPS = 256;
const STEEPEST_RATIO = RATIO_STEPS - 1;
const RADIANS_PER_DEGREE = Math.PI / HALF_TURN;

export const normalizeAngle = (angle: number): number => {
  if (angle >= FULL_TURN) return angle % FULL_TURN;
  return angle < 0 ? FULL_TURN + (angle % FULL_TURN) : angle;
};

const findSharpAngle = (shorter: number, longer: number): number => {
  const ratio = Math.min(STEEPEST_RATIO, Math.abs(divide(shorter * RATIO_STEPS, longer || 1)));
  return Math.round(Math.atan(ratio / STEEPEST_RATIO) / RADIANS_PER_DEGREE);
};

export const findAngle = (x: number, y: number): number => {
  if (Math.abs(x) <= Math.abs(y)) {
    const sharpAngle = findSharpAngle(x, y);
    if (y < 0) return x > 0 ? sharpAngle : FULL_TURN - sharpAngle;
    return x > 0 ? HALF_TURN - sharpAngle : HALF_TURN + sharpAngle;
  }
  const sharpAngle = y < 0 ? -findSharpAngle(y, x) : findSharpAngle(y, x);
  return x > 0 ? QUARTER_TURN + sharpAngle : QUARTER_TURN + HALF_TURN - sharpAngle;
};

export const turnRotation = (rotation: number, steps: number): number => (rotation + steps) & ROTATION_MASK;

export const findRotation = (angle: number): number =>
  turnRotation(divide(normalizeAngle(angle - NEAREST_ROTATION_SHIFT), EIGHTH_TURN), 1);
