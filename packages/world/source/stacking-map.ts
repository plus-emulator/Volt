import type { Tile } from './floor-plan.ts';

const BLOCKED_BIT = 0x4000;
const HEIGHT_MASK = 0x3fff;
const STEPS_PER_HEIGHT = 256;

export class StackingMap {
  readonly #width: number;
  readonly #stackingCodes: Int16Array;

  constructor(width: number, stackingCodes: Iterable<number>) {
    this.#width = width;
    this.#stackingCodes = Int16Array.from(stackingCodes);
  }

  get levels(): readonly number[] {
    const heights = Array.from(
      this.#stackingCodes.filter((code) => code >= 0),
      (code) => code & HEIGHT_MASK,
    );
    return [...new Set(heights)].toSorted((first, second) => second - first).map((height) => height / STEPS_PER_HEIGHT);
  }

  heightAt({ x, y }: Tile): number | undefined {
    const code = this.#readCode(x, y);
    return code < 0 ? undefined : (code & HEIGHT_MASK) / STEPS_PER_HEIGHT;
  }

  canStackOn({ x, y }: Tile): boolean {
    const code = this.#readCode(x, y);
    return code >= 0 && (code & BLOCKED_BIT) === 0;
  }

  change({ x, y }: Tile, stackingCode: number): void {
    if (this.#hasTile(x, y)) this.#stackingCodes[y * this.#width + x] = stackingCode;
  }

  #readCode(x: number, y: number): number {
    return this.#hasTile(x, y) ? (this.#stackingCodes[y * this.#width + x] ?? -1) : -1;
  }

  #hasTile(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.#width && y * this.#width < this.#stackingCodes.length;
  }
}
