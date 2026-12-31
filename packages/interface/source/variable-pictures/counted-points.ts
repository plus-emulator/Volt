import { NEAREST } from './moving-value.ts';
import type { ShownPoints } from './picture-color.ts';

export interface PointsAtPath extends ShownPoints {
  readonly path: number;
  readonly highestSince: number;
}

const BETWEEN = '…';

const findHighest = (path: number, from: PointsAtPath, to: PointsAtPath): string => {
  const firstLevel = Math.floor(from.path);
  if (to.path > from.path) {
    if (path < firstLevel + 1 - NEAREST) return from.highest;
    return path >= to.highestSince - NEAREST ? to.highest : BETWEEN;
  }
  if (path >= firstLevel + NEAREST) return from.highest;
  return path <= Math.floor(to.path) + 1 + NEAREST ? to.highest : BETWEEN;
};

const countBetween = (part: number, from: number, to: number): number => {
  if (part <= NEAREST) return from;
  return part >= 1 - NEAREST ? to : Math.trunc(from + (to - from) * part);
};

export const countPoints = (path: number, from: PointsAtPath, to: PointsAtPath): PointsAtPath => {
  const distance = to.path - from.path;
  if (Math.abs(distance) <= NEAREST) return { ...to, path };
  const part = Math.max(0, Math.min(1, (path - from.path) / distance));
  return { ...to, path, current: countBetween(part, from.current, to.current), highest: findHighest(path, from, to) };
};
