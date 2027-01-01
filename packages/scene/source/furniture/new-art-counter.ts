import type { Sprite } from '../sprite.ts';
import type { FurnitureArt } from './furniture-art.ts';

export class NewArtCounter {
  readonly #seenArts = new Set<FurnitureArt>();

  forget(): void {
    this.#seenArts.clear();
  }

  countPixels(art: FurnitureArt, sprites: readonly Sprite[]): number {
    if (this.#seenArts.has(art)) return 0;
    this.#seenArts.add(art);
    return sprites.flatMap(({ images }) => images).reduce((count, { frame }) => count + frame.width * frame.height, 0);
  }
}
