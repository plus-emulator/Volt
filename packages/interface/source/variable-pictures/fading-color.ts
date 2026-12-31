import { type Rgb, readStop, writeColor } from './picture-color.ts';

const FADE_MILLISECONDS = 300;

export class FadingColor {
  #direction = 0;
  #from: Rgb;
  #startedAt = Number.NEGATIVE_INFINITY;
  #stop: number;

  constructor(stop: number) {
    this.#stop = stop;
    this.#from = readStop(stop);
  }

  isFading(now: number): boolean {
    return now < this.#startedAt + FADE_MILLISECONDS;
  }

  turnTo(wanted: number, now: number): string {
    const stop = this.#findNextStop(wanted, now);
    if (stop !== this.#stop) {
      this.#from = this.#mix(now);
      this.#direction = Math.sign(stop - this.#stop);
      this.#stop = stop;
      this.#startedAt = now;
    }
    return writeColor(this.#mix(now));
  }

  #findNextStop(wanted: number, now: number): number {
    const direction = Math.sign(wanted - this.#stop);
    if (!this.isFading(now)) return this.#stop + direction;
    return direction === this.#direction ? this.#stop : wanted;
  }

  #mix(now: number): Rgb {
    const part = Math.max(0, Math.min(1, (now - this.#startedAt) / FADE_MILLISECONDS));
    const [red, green, blue] = readStop(this.#stop);
    const [fromRed, fromGreen, fromBlue] = this.#from;
    const blend = (from: number, to: number): number => Math.round(from + (to - from) * part);
    return [blend(fromRed, red), blend(fromGreen, green), blend(fromBlue, blue)];
  }
}
