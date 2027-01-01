import type { Sprite, SpriteImage } from '../sprite.ts';
import type { LightColor } from './lamp-light.ts';

export interface Bulb {
  readonly rise: number;
  readonly color: LightColor;
}

const CHANNELS = 3;
const FULL_CHANNEL = 0xff;
const BRIGHTNESS_FOCUS = 6;
const WARMTH: LightColor = [1, 0.84, 0.62];
const PLAIN_BULB: Bulb = { rise: 40, color: WARMTH };

const readChannel = (color: number, shift: number): number => ((color >>> shift) & FULL_CHANNEL) / FULL_CHANNEL;

class LampPicture {
  readonly #left: number;
  readonly #top: number;
  readonly #width: number;
  readonly #channels: Float32Array;

  constructor(images: readonly SpriteImage[]) {
    this.#left = Math.min(...images.map(({ offsetX }) => offsetX));
    this.#top = Math.min(...images.map(({ offsetY }) => offsetY));
    this.#width = Math.max(...images.map(({ frame, offsetX }) => offsetX + frame.width)) - this.#left;
    const height = Math.max(...images.map(({ frame, offsetY }) => offsetY + frame.height)) - this.#top;
    this.#channels = new Float32Array(this.#width * height * CHANNELS);
    for (const image of images) this.#addImage(image);
  }

  findBulb(): Bulb {
    const channels = this.#channels;
    const total = { weight: 0, row: 0, red: 0, green: 0, blue: 0 };
    for (let place = 0; place < channels.length; place += CHANNELS) {
      const red = channels[place] ?? 0;
      const green = channels[place + 1] ?? 0;
      const blue = channels[place + 2] ?? 0;
      const weight = Math.max(red, green, blue) ** BRIGHTNESS_FOCUS;
      total.weight += weight;
      total.row += weight * Math.floor(place / CHANNELS / this.#width);
      total.red += weight * red;
      total.green += weight * green;
      total.blue += weight * blue;
    }
    if (total.weight === 0) return PLAIN_BULB;
    const [red, green, blue] = [total.red * WARMTH[0], total.green * WARMTH[1], total.blue * WARMTH[2]];
    const strongest = Math.max(red, green, blue);
    return {
      rise: -this.#top - total.row / total.weight,
      color: [red / strongest, green / strongest, blue / strongest],
    };
  }

  #addImage(image: SpriteImage): void {
    const { frame, isFlipped, offsetX, offsetY } = image;
    const { colorIndexes, palette, width } = frame.sheet;
    for (let row = 0; row < frame.height; row += 1) {
      const rowStart = (offsetY - this.#top + row) * this.#width + offsetX - this.#left;
      for (let column = 0; column < frame.width; column += 1) {
        const color = palette[colorIndexes[(frame.y + row) * width + frame.x + column] ?? 0] ?? 0;
        const shownColumn = isFlipped ? frame.width - 1 - column : column;
        this.#addPixel((rowStart + shownColumn) * CHANNELS, color, image);
      }
    }
  }

  #addPixel(place: number, color: number, { alpha, blend, tint }: SpriteImage): void {
    const channels = this.#channels;
    const opacity = readChannel(color, 24) * alpha;
    const kept = blend === 'add' ? 1 : 1 - opacity;
    for (let channel = 0; channel < CHANNELS; channel += 1) {
      const light = readChannel(color, channel * 8) * readChannel(tint, 16 - channel * 8) * opacity;
      channels[place + channel] = Math.min((channels[place + channel] ?? 0) * kept + light, 1);
    }
  }
}

export const readBulb = (sprites: readonly Sprite[]): Bulb => {
  const images = sprites
    .flatMap((sprite) => sprite.images)
    .filter(({ blend }) => blend === 'normal' || blend === 'add');
  return images.length === 0 ? PLAIN_BULB : new LampPicture(images).findBulb();
};
