import type { Sprite } from './sprite.ts';

const WALL_SHIFT = 0.5;

const readOwnerNumber = ({ owner }: Sprite): number => {
  if (owner?.kind === 'avatar') return owner.roomIndex;
  return owner?.kind === 'wall' ? owner.id - WALL_SHIFT : (owner?.id ?? 0);
};

export const compareDepth = (first: Sprite, second: Sprite): number =>
  second.depth - first.depth || readOwnerNumber(second) - readOwnerNumber(first);

export const countBehind = (sprites: readonly Sprite[], depth: number, knownCount = 0): number => {
  const next = sprites[knownCount];
  if (!next || next.depth < depth) return knownCount;
  let lowest = knownCount + 1;
  let highest = sprites.length;
  while (lowest < highest) {
    const middle = Math.floor((lowest + highest) / 2);
    const sprite = sprites[middle];
    if (sprite && sprite.depth >= depth) lowest = middle + 1;
    else highest = middle;
  }
  return lowest;
};

export class DepthOrder {
  #sprites: readonly Sprite[] = [];
  #depths: number[] = [];
  #ownerNumbers: number[] = [];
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

  #hasNewDepths(sprites: readonly Sprite[]): boolean {
    let hasChanged = sprites.length !== this.#places.length;
    for (let place = 0; place < sprites.length; place += 1) {
      const sprite = sprites[place];
      if (!sprite || sprite === this.#sprites[place]) continue;
      const ownerNumber = readOwnerNumber(sprite);
      if (sprite.depth === this.#depths[place] && ownerNumber === this.#ownerNumbers[place]) continue;
      this.#depths[place] = sprite.depth;
      this.#ownerNumbers[place] = ownerNumber;
      hasChanged = true;
    }
    return hasChanged;
  }

  #sort(count: number): void {
    const depths = this.#depths;
    const ownerNumbers = this.#ownerNumbers;
    this.#places = this.#places.filter((place) => place < count);
    for (let place = this.#places.length; place < count; place += 1) this.#places.push(place);
    this.#places.sort(
      (first, second) =>
        (depths[second] ?? 0) - (depths[first] ?? 0) ||
        (ownerNumbers[second] ?? 0) - (ownerNumbers[first] ?? 0) ||
        first - second,
    );
  }
}
