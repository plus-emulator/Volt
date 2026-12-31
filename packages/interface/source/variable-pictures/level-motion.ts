import type { ShownPicture } from '@volt/world';
import { countPoints, type PointsAtPath } from './counted-points.ts';
import { type Motion, MovingValue, NEAREST } from './moving-value.ts';
import { findPictureColor, type PartOfLevel, type ShownAmount } from './picture-color.ts';
import type { PictureMotion } from './picture-motion.ts';
import { hasLastLevel, readFilledPart, readRange } from './picture-range.ts';

const MOTION: Motion = { gain: 8e-6, brake: 6e-6, fastest: 0.02 };

const readLevel = ({ options }: ShownPicture): number =>
  Math.max(0, Math.trunc(Number(options.get('current_level')) || 0));

const readPart = (shown: ShownPicture): PartOfLevel => ({
  level: readLevel(shown),
  filled: hasLastLevel(shown) ? 1 : readFilledPart(shown),
});

const readPath = (shown: ShownPicture): number => {
  const { filled, level } = readPart(shown);
  return hasLastLevel(shown) ? level : level + filled;
};

const readPoints = (shown: ShownPicture): PointsAtPath => {
  const highest = Math.max(0, Number(readRange(shown)[1]));
  const path = readPath(shown);
  const isAtStart = path > 0 && path % 1 <= NEAREST && !hasLastLevel(shown);
  return {
    path,
    highestSince: isAtStart ? path - 1 : Math.floor(path),
    current: Math.max(0, Math.min(highest, Number(shown.value))),
    highest: String(highest),
  };
};

export class LevelMotion implements PictureMotion {
  #from: PointsAtPath;
  readonly #path: MovingValue;
  #shown: ShownPicture;
  #to: PointsAtPath;

  constructor(shown: ShownPicture, now: number) {
    this.#shown = shown;
    this.#path = new MovingValue(MOTION, readPath(shown), now);
    this.#to = readPoints(shown);
    this.#from = this.#to;
  }

  moveTo(shown: ShownPicture, now: number): void {
    this.#path.moveTo(readPath(shown), now);
    this.#from = this.#readPoints();
    this.#to = readPoints(shown);
    this.#shown = shown;
  }

  isMoving(): boolean {
    return this.#path.isMoving;
  }

  update(now: number): ShownAmount {
    this.#path.update(now);
    const part = this.#readPart();
    return { ...part, color: findPictureColor(this.#shown, part), points: this.#readPoints() };
  }

  #readPoints(): PointsAtPath {
    if (!this.#path.isMoving) return this.#to;
    return countPoints(this.#path.value, this.#from, this.#to);
  }

  #readPart(): PartOfLevel {
    if (!this.#path.isMoving) return readPart(this.#shown);
    const { value } = this.#path;
    const level = Math.floor(value);
    return { level, filled: value - level };
  }
}
