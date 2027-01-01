import type { SpriteImage } from '../sprite.ts';
import type { FigureArt } from './figure-art.ts';
import type { PosedFrame } from './posed-frame.ts';

export interface ShownPose {
  readonly art: FigureArt;
  readonly images: readonly SpriteImage[];
  readonly marks: readonly SpriteImage[];
  readonly effectFrame: PosedFrame;
  readonly endsAt: number;
}
