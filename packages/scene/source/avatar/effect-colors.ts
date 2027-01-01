import type { SpriteImage } from '../sprite.ts';
import { mergeImages } from './merge-images.ts';

const FULL_CHANNEL = 0xff;

export type FigureRecolorer = (image: SpriteImage) => SpriteImage;

const SILHOUETTE_OPACITY = 150 / FULL_CHANNEL;

export const drawSilhouette: FigureRecolorer = (image) => ({ ...image, alpha: SILHOUETTE_OPACITY });

export const recolorFigure = (
  images: readonly SpriteImage[],
  recolor: FigureRecolorer | undefined,
): readonly SpriteImage[] => (recolor && images.length > 0 ? [recolor(mergeImages(images))] : images);
