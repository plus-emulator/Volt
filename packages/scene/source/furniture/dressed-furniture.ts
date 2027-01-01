import type { FurnitureReference } from '@volt/world';
import { DepthOrder } from '../depth-order.ts';
import type { Dressers } from '../dressers.ts';
import type { Sprite } from '../sprite.ts';
import type { Furnishings, FurnitureChange } from './furnishings.ts';
import type { RedrawnFurniture } from './furniture-display.ts';
import { Highlights } from './highlights.ts';

const FADED_OPACITY = 0.2;

interface DressOptions {
  readonly furnishings: Furnishings;
  readonly dressers: Dressers;
  readonly onChange: () => void;
}

export class DressedFurniture {
  readonly highlights = new Highlights(() => this.dressAgain());
  readonly #options: DressOptions;
  readonly #order = new DepthOrder();
  #sprites: Sprite[] = [];
  readonly #fadedSprites = new WeakMap<Sprite, Sprite>();
  #isFaded = false;
  #hasNewDress = false;

  constructor(options: DressOptions) {
    this.#options = options;
  }

  get sprites(): readonly Sprite[] {
    return this.#sprites;
  }

  countBehind(depth: number, knownCount: number): number {
    return this.#order.countBehind(depth, knownCount);
  }

  fade(isFaded: boolean): void {
    if (isFaded === this.#isFaded) return;
    this.#isFaded = isFaded;
    this.dressAgain();
  }

  dressAgain(): void {
    this.#hasNewDress = true;
    this.#options.onChange();
  }

  update({ hasNewFurniture, redrawnFurniture }: FurnitureChange, now: number): void {
    const isOutdated = this.#options.dressers.prepare(now) || this.#hasNewDress || hasNewFurniture;
    this.#hasNewDress = false;
    if (isOutdated || !redrawnFurniture.every((redrawn) => this.#exchange(redrawn))) this.#dressAll();
  }

  #dressAll(): void {
    const dressed: Sprite[] = [];
    for (const kind of ['floor', 'wall'] as const) {
      for (const { furniture, sprites } of this.#options.furnishings[kind].placedFurniture) {
        for (const sprite of this.#dress({ kind, id: furniture.id }, sprites)) dressed.push(sprite);
      }
    }
    this.#sprites = [...this.#order.arrange(dressed)];
  }

  #dress(furniture: FurnitureReference, sprites: readonly Sprite[]): readonly Sprite[] {
    const dressed = this.highlights.apply(furniture, this.#options.dressers.dressFurniture(furniture, sprites));
    return this.#isFaded ? dressed.map((sprite) => this.#fade(sprite)) : dressed;
  }

  #fade(sprite: Sprite): Sprite {
    const faded = this.#fadedSprites.get(sprite) ?? { ...sprite, opacity: (sprite.opacity ?? 1) * FADED_OPACITY };
    this.#fadedSprites.set(sprite, faded);
    return faded;
  }

  #exchange({ kind, placed, previousSprites }: RedrawnFurniture): boolean {
    const furniture = { kind, id: placed.furniture.id };
    const previous = this.#dress(furniture, previousSprites);
    const dressed = this.#dress(furniture, placed.sprites);
    return dressed.length === previous.length && dressed.every((sprite, place) => this.#swap(previous[place], sprite));
  }

  #swap(previous: Sprite | undefined, sprite: Sprite): boolean {
    if (sprite === previous) return true;
    const { depth } = sprite;
    if (depth !== previous?.depth) return false;
    let place = this.countBehind(depth, 0) - 1;
    while (this.#sprites[place]?.depth === depth && this.#sprites[place] !== previous) place -= 1;
    if (this.#sprites[place] !== previous) return false;
    this.#sprites[place] = sprite;
    return true;
  }
}
