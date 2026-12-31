import type { ShownPicture } from '@volt/world';
import type { ShownAmount } from './picture-color.ts';

export interface PictureMotion {
  readonly moveTo: (shown: ShownPicture, now: number) => void;
  readonly update: (now: number) => ShownAmount;
  readonly isMoving: (now: number) => boolean;
}
