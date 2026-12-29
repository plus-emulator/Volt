import type { Sprite, SpriteImage } from '../sprite.ts';
import type { LightColor } from './lamp-light.ts';

export interface Bulb {
  readonly rise: number;
  readonly color: LightColor;
}

const FULL_CHANNEL = 0xff;
const BRIGHTNESS_FOCUS = 6;
const WARMTH: LightColor = [1, 0.84, 0.62];
const PLAIN_BULB: Bulb = { rise: 40, color: WARMTH };

const readChannel = (color: number, shift: number): number => ((color >>> shift) & FULL_CHANNEL) / FULL_CHANNEL;

class BrightPixels {
  #weight = 0;
  #row = 0;
  #red = 0;
  #green = 0;
  #blue = 0;

  addImage({ alpha, frame, offsetY, tint }: SpriteImage): void {
    const { colorIndexes, palette, width } = frame.sheet;
    const redTint = readChannel(tint, 16);
    const greenTint = readChannel(tint, 8);
    const blueTint = readChannel(tint, 0);
    for (let row = 0; row < frame.height; row += 1) {
      const rowStart = (frame.y + row) * width + frame.x;
      for (let pixel = rowStart; pixel < rowStart + frame.width; pixel += 1) {
        const color = palette[colorIndexes[pixel] ?? 0] ?? 0;
        const opacity = readChannel(color, 24) * alpha;
        const red = readChannel(color, 0) * redTint;
        const green = readChannel(color, 8) * greenTint;
        const blue = readChannel(color, 16) * blueTint;
        const weight = (Math.max(red, green, blue) * opacity) ** BRIGHTNESS_FOCUS;
        this.#weight += weight;
        this.#row += weight * (offsetY + row);
        this.#red += weight * red;
        this.#green += weight * green;
        this.#blue += weight * blue;
      }
    }
  }

  findBulb(): Bulb {
    if (this.#weight === 0) return PLAIN_BULB;
    const red = this.#red * WARMTH[0];
    const green = this.#green * WARMTH[1];
    const blue = this.#blue * WARMTH[2];
    const strongest = Math.max(red, green, blue);
    return { rise: -this.#row / this.#weight, color: [red / strongest, green / strongest, blue / strongest] };
  }
}

export const readBulb = (sprites: readonly Sprite[]): Bulb => {
  const brightPixels = new BrightPixels();
  for (const { images } of sprites) {
    for (const image of images) brightPixels.addImage(image);
  }
  return brightPixels.findBulb();
};
