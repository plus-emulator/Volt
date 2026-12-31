import type { ShownPicture } from '@volt/world';
import { FadingColor } from './fading-color.ts';
import { type Motion, MovingValue } from './moving-value.ts';
import { findPictureColor, findStop, hasRedToGreen, type ShownAmount } from './picture-color.ts';
import type { PictureMotion } from './picture-motion.ts';
import { readFilledPart } from './picture-range.ts';

const MOTION: Motion = { gain: 1e-5, brake: 8e-6, fastest: 0.003 };

export class BarMotion implements PictureMotion {
  readonly #color: FadingColor | undefined;
  readonly #part: MovingValue;
  #shown: ShownPicture;

  constructor(shown: ShownPicture, now: number) {
    const filled = readFilledPart(shown);
    this.#shown = shown;
    this.#part = new MovingValue(MOTION, filled, now);
    this.#color = hasRedToGreen(shown) ? new FadingColor(findStop(filled)) : undefined;
  }

  moveTo(shown: ShownPicture, now: number): void {
    this.#shown = shown;
    this.#part.moveTo(readFilledPart(shown), now);
  }

  isMoving(now: number): boolean {
    return this.#part.isMoving || this.#color?.isFading(now) === true;
  }

  update(now: number): ShownAmount {
    this.#part.update(now);
    const part = { level: 0, filled: this.#part.value };
    return { ...part, color: this.#color?.turnTo(findStop(part.filled), now) ?? findPictureColor(this.#shown, part) };
  }
}
