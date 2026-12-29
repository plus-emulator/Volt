import type { Sprite } from './sprite.ts';

export class DepthOrder {
  #places: number[] = [];

  arrange(sprites: readonly Sprite[]): readonly Sprite[] {
    const depths = Float64Array.from(sprites, ({ depth }) => depth);
    const places = this.#places.filter((place) => place < sprites.length);
    for (let place = places.length; place < sprites.length; place += 1) places.push(place);
    this.#places = places.sort((first, second) => (depths[second] ?? 0) - (depths[first] ?? 0) || first - second);
    const arranged: Sprite[] = [];
    for (const place of places) {
      const sprite = sprites[place];
      if (sprite) arranged.push(sprite);
    }
    return arranged;
  }
}
