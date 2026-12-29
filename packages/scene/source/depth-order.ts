import type { Sprite } from './sprite.ts';

export class DepthOrder {
  #sprites: readonly Sprite[] = [];
  #depths: number[] = [];
  #places: number[] = [];
  #arranged: readonly Sprite[] = [];

  arrange(sprites: readonly Sprite[]): readonly Sprite[] {
    if (sprites === this.#sprites) return this.#arranged;
    if (this.#hasNewDepths(sprites)) this.#sort(sprites.length);
    this.#sprites = sprites;
    const arranged: Sprite[] = [];
    for (const place of this.#places) {
      const sprite = sprites[place];
      if (sprite) arranged.push(sprite);
    }
    this.#arranged = arranged;
    return arranged;
  }

  countBehind(depth: number, knownCount: number): number {
    let lowest = knownCount;
    let highest = this.#places.length;
    if (this.#depthAt(lowest) < depth) return lowest;
    while (lowest < highest) {
      const middle = Math.floor((lowest + highest) / 2);
      if (this.#depthAt(middle) >= depth) lowest = middle + 1;
      else highest = middle;
    }
    return lowest;
  }

  #depthAt(rank: number): number {
    return this.#depths[this.#places[rank] ?? 0] ?? 0;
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
