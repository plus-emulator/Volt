import type { ShownPicture } from '@volt/world';
import { findPictureColor, type ShownAmount } from './picture-color.ts';
import type { PictureMotion } from './picture-motion.ts';

const EMPTY = { level: 0, filled: 0 };

export class StillMotion implements PictureMotion {
  #shown: ShownPicture;

  constructor(shown: ShownPicture) {
    this.#shown = shown;
  }

  moveTo(shown: ShownPicture): void {
    this.#shown = shown;
  }

  isMoving(): boolean {
    return false;
  }

  update(): ShownAmount {
    return { ...EMPTY, color: findPictureColor(this.#shown, EMPTY) };
  }
}
