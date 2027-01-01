import { compareDepth, countBehind } from '../depth-order.ts';
import type { Sprite } from '../sprite.ts';

export class SortedSprites {
  #sprites: Sprite[] = [];
  #moveCount = 0;

  get sprites(): readonly Sprite[] {
    return this.#sprites;
  }

  get moveCount(): number {
    return this.#moveCount;
  }

  replaceAll(sprites: Sprite[]): void {
    this.#sprites = sprites;
    this.#moveCount += 1;
  }

  swap(previous: Sprite, sprite: Sprite): boolean {
    const place = this.#find(previous);
    if (place === undefined) return false;
    this.#sprites[place] = sprite;
    return true;
  }

  exchange(lost: readonly Sprite[], added: readonly Sprite[]): boolean {
    const lostPlaces = new Set(lost.map((sprite) => this.#find(sprite)));
    if (lostPlaces.has(undefined)) return false;
    this.#moveCount += 1;
    const sorted = added.toSorted(compareDepth);
    const growth = sorted.length - lost.length;
    const end = growth === 0 ? this.#findEnd(lostPlaces, sorted.at(-1)) : this.#sprites.length;
    const keptEnd = this.#closeGaps(lostPlaces, end);
    if (growth > 0) this.#sprites.push(...sorted.slice(0, growth));
    this.#mergeBackwards(sorted, keptEnd, end + growth);
    if (growth < 0) this.#sprites.length += growth;
    return true;
  }

  #findEnd(lostPlaces: ReadonlySet<number | undefined>, last: Sprite | undefined): number {
    const lastPlace = last ? countBehind(this.#sprites, last.depth) : 0;
    return Math.max(lastPlace, ...lostPlaces.values().map((place = 0) => place + 1));
  }

  #closeGaps(lostPlaces: ReadonlySet<number | undefined>, end: number): number {
    let keptEnd = Math.min(end, ...lostPlaces.values().map((place = end) => place));
    for (let place = keptEnd; place < end; place += 1) {
      if (lostPlaces.has(place)) continue;
      this.#move(place, keptEnd);
      keptEnd += 1;
    }
    return keptEnd;
  }

  #mergeBackwards(sorted: readonly Sprite[], keptEnd: number, end: number): void {
    let keptCount = keptEnd;
    let target = end;
    for (const sprite of sorted.toReversed()) {
      target -= 1;
      while (this.#isInFront(keptCount - 1, sprite)) {
        this.#move(keptCount - 1, target);
        keptCount -= 1;
        target -= 1;
      }
      this.#sprites[target] = sprite;
    }
  }

  #isInFront(place: number, sprite: Sprite): boolean {
    const kept = this.#sprites[place];
    return kept !== undefined && compareDepth(kept, sprite) > 0;
  }

  #move(from: number, to: number): void {
    const sprite = this.#sprites[from];
    if (sprite) this.#sprites[to] = sprite;
  }

  #find(sprite: Sprite): number | undefined {
    let place = countBehind(this.#sprites, sprite.depth) - 1;
    while (this.#sprites[place] !== sprite) {
      if (this.#sprites[place]?.depth !== sprite.depth) return undefined;
      place -= 1;
    }
    return place;
  }
}
