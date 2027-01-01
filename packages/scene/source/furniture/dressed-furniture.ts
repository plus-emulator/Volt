import type { FurnitureReference } from '@volt/world';
import { DepthOrder } from '../depth-order.ts';
import type { Dressers } from '../dressers.ts';
import type { Sprite } from '../sprite.ts';
import type { Furnishings } from './furnishings.ts';
import type { FurnitureChange, RedrawnFurniture } from './furniture-display.ts';
import { SortedSprites } from './sorted-sprites.ts';

const MOST_EXCHANGED_SHARE = 0.15;
const FADED_OPACITY = 0.2;

interface DressOptions {
  readonly furnishings: Furnishings;
  readonly dressers: Dressers;
  readonly onChange: () => void;
}

interface Exchange {
  readonly previous: readonly Sprite[];
  readonly dressed: readonly Sprite[];
}

const hasSameDepths = ({ dressed, previous }: Exchange): boolean =>
  dressed.length === previous.length && dressed.every(({ depth }, place) => depth === previous[place]?.depth);

export class DressedFurniture {
  readonly #options: DressOptions;
  readonly #order = new DepthOrder();
  readonly #sorted = new SortedSprites();
  readonly #fadedSprites = new WeakMap<Sprite, Sprite>();
  #isFaded = false;
  #hasNewDress = false;

  constructor(options: DressOptions) {
    this.#options = options;
  }

  get sprites(): readonly Sprite[] {
    return this.#sorted.sprites;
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

  update({ hasLostFurniture, redrawnFurniture }: FurnitureChange, now: number): void {
    const { dressers, furnishings } = this.#options;
    const hasManyChanges = redrawnFurniture.length > furnishings.placedCount * MOST_EXCHANGED_SHARE;
    const isOutdated = dressers.prepare(now) || this.#hasNewDress || hasLostFurniture || hasManyChanges;
    this.#hasNewDress = false;
    if (isOutdated || !this.#exchangeAll(redrawnFurniture.map((redrawn) => this.#dressBoth(redrawn)))) this.#dressAll();
  }

  #dressAll(): void {
    const dressed: Sprite[] = [];
    for (const kind of ['floor', 'wall'] as const) {
      for (const { furniture, sprites } of this.#options.furnishings[kind].placedFurniture) {
        for (const sprite of this.#dress({ kind, id: furniture.id }, sprites)) dressed.push(sprite);
      }
    }
    this.#sorted.replaceAll(this.#order.arrange(dressed));
  }

  #dress(furniture: FurnitureReference, sprites: readonly Sprite[]): readonly Sprite[] {
    const dressed = this.#options.dressers.dressFurniture(furniture, sprites);
    return this.#isFaded ? dressed.map((sprite) => this.#fade(sprite)) : dressed;
  }

  #fade(sprite: Sprite): Sprite {
    const faded = this.#fadedSprites.get(sprite) ?? { ...sprite, opacity: (sprite.opacity ?? 1) * FADED_OPACITY };
    this.#fadedSprites.set(sprite, faded);
    return faded;
  }

  #dressBoth({ kind, placed, previousSprites }: RedrawnFurniture): Exchange {
    const furniture = { kind, id: placed.furniture.id };
    return { previous: this.#dress(furniture, previousSprites), dressed: this.#dress(furniture, placed.sprites) };
  }

  #exchangeAll(exchanges: readonly Exchange[]): boolean {
    const moved: Exchange[] = [];
    for (const exchange of exchanges) {
      if (!hasSameDepths(exchange)) moved.push(exchange);
      else if (!this.#swapAll(exchange)) return false;
    }
    if (moved.length === 0) return true;
    return this.#sorted.exchange(
      moved.flatMap(({ previous }) => previous),
      moved.flatMap(({ dressed }) => dressed),
    );
  }

  #swapAll({ dressed, previous }: Exchange): boolean {
    return dressed.every((sprite, place) => {
      const shown = previous[place];
      return shown === sprite || (shown !== undefined && this.#sorted.swap(shown, sprite));
    });
  }
}
