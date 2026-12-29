import type { Frame, Sprite, SpriteImage } from '../sprite.ts';
import { isOpaque } from '../find-sprite-owner.ts';
import { type Mask, measureDistances } from './measure-distances.ts';

export interface Glow {
  readonly reach: number;
  readonly fade: (distance: number) => number;
}

interface PlacedImage {
  readonly image: SpriteImage;
  readonly left: number;
  readonly top: number;
}

type Silhouette = Pick<SpriteImage, 'frame' | 'offsetX' | 'offsetY' | 'isFlipped'>;

const LEVELS = 32;
const OPAQUE = 0xff;
const WHITE = 0xffffff;
const ALPHA_SHIFT = 24;
const MOST_REMEMBERED = 400;
const PALETTE = Uint32Array.from(
  { length: LEVELS },
  (_empty, level) => ((Math.round((level / (LEVELS - 1)) * OPAQUE) << ALPHA_SHIFT) | WHITE) >>> 0,
);

const placeImages = (sprites: readonly [Sprite, ...Sprite[]]): readonly PlacedImage[] =>
  sprites.flatMap(({ images, x, y }) =>
    images
      .filter(({ blend }) => blend === 'normal')
      .map((image) => ({
        image,
        left: Math.round(x - sprites[0].x + image.offsetX),
        top: Math.round(y - sprites[0].y + image.offsetY),
      })),
  );

const stampImage = ({ distances, width }: Mask, { image, left, top }: PlacedImage): void => {
  const { frame, isFlipped } = image;
  for (let row = 0; row < frame.height; row += 1) {
    for (let column = 0; column < frame.width; column += 1) {
      const sourceColumn = isFlipped ? frame.width - 1 - column : column;
      if (isOpaque(frame, sourceColumn, row)) distances[(top + row) * width + left + column] = 0;
    }
  }
};

const drawSilhouette = (placedImages: readonly PlacedImage[], { fade, reach }: Glow): Silhouette => {
  const offsetX = Math.min(...placedImages.map(({ left }) => left)) - reach;
  const offsetY = Math.min(...placedImages.map(({ top }) => top)) - reach;
  const width = Math.max(...placedImages.map(({ image, left }) => left + image.frame.width)) + reach - offsetX;
  const height = Math.max(...placedImages.map(({ image, top }) => top + image.frame.height)) + reach - offsetY;
  const mask = { width, height, distances: new Float32Array(width * height).fill(Number.POSITIVE_INFINITY) };
  for (const { image, left, top } of placedImages) {
    stampImage(mask, { image, left: left - offsetX, top: top - offsetY });
  }
  measureDistances(mask);
  const colorIndexes = Uint8Array.from(mask.distances, (distance) =>
    distance > reach ? 0 : Math.round(fade(distance) * (LEVELS - 1)),
  );
  const frame = { sheet: { width, colorIndexes, palette: PALETTE }, x: 0, y: 0, width, height };
  return { frame, offsetX, offsetY, isFlipped: false };
};

export class Silhouettes {
  readonly #numbers = new WeakMap<Frame['sheet'], number>();
  readonly #drawn = new Map<string, Silhouette>();
  #sheetCount = 0;

  draw(sprites: readonly [Sprite, ...Sprite[]], glow: Glow): Silhouette | undefined {
    const placedImages = placeImages(sprites);
    if (placedImages.length === 0) return undefined;
    const key = [glow.reach, glow.fade(0), ...placedImages.map((placed) => this.#nameImage(placed))].join(' ');
    const silhouette = this.#drawn.get(key) ?? drawSilhouette(placedImages, glow);
    if (this.#drawn.size > MOST_REMEMBERED) this.#drawn.clear();
    this.#drawn.set(key, silhouette);
    return silhouette;
  }

  #nameImage({ image: { frame, isFlipped }, left, top }: PlacedImage): string {
    const sheetNumber = this.#numbers.get(frame.sheet) ?? this.#sheetCount;
    if (sheetNumber === this.#sheetCount) {
      this.#sheetCount += 1;
      this.#numbers.set(frame.sheet, sheetNumber);
    }
    return `${sheetNumber},${frame.x},${frame.y},${left},${top},${Number(isFlipped)}`;
  }
}
