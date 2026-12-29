import type { Sprite } from './sprite.ts';

export class DepthOrder {
  #sprites: readonly Sprite[] = [];
  #depths: number[] = [];
  #places: number[] = [];

  arrange(sprites: readonly Sprite[]): readonly Sprite[] {
    if (this.#hasNewDepths(sprites)) this.#sort(sprites.length);
    this.#sprites = sprites;
    const arranged: Sprite[] = [];
    for (const place of this.#places) {
      const sprite = sprites[place];
      if (sprite) arranged.push(sprite);
    }
    return arranged;
  }

  #hasNewDepths(sprites: readonly Sprite[]): boolean {
    let hasChanged = sprites.length !== this.#places.length;
    for (let place = 0; place < sprites.length; place += 1) {
      const sprite = sprites[place];
      if (!sprite || sprite === this.#sprites[place] || sprite.depth === this.#depths[place]) continue;
      this.#depths[place] = sprite.depth;
      hasChanged = true;
    }
    return hasChanged;
  }

  #sort(count: number): void {
    const depths = this.#depths;
    this.#places = this.#places.filter((place) => place < count);
    for (let place = this.#places.length; place < count; place += 1) this.#places.push(place);
    this.#places.sort((first, second) => (depths[second] ?? 0) - (depths[first] ?? 0) || first - second);
  }
}
