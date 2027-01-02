import type { FurnitureReference, HolderReference } from '@volt/world';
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
  readonly #dressedSprites = new WeakMap<readonly Sprite[], readonly Sprite[]>();
  readonly #fadedSprites = new WeakMap<Sprite, Sprite>();
  #isFaded = false;
  #hasNewDress = false;

  constructor(options: DressOptions) {
    this.#options = options;
  }

  get sorted(): Pick<SortedSprites, 'sprites' | 'moveCount'> {
    return this.#sorted;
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
    dressers.prepare(now);
    const { changedHolders } = dressers;
    const changeCount = redrawnFurniture.length + changedHolders.length;
    const hasManyChanges = changeCount > furnishings.placedCount * MOST_EXCHANGED_SHARE;
    const isOutdated = dressers.hasNewDress || this.#hasNewDress || hasLostFurniture || hasManyChanges;
    this.#hasNewDress = false;
    if (isOutdated || !this.#exchangeAll(this.#dressChanged(redrawnFurniture, changedHolders))) {
      this.#dressAll();
    }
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
    const ownSprites = this.#options.dressers.dressFurniture(furniture, sprites);
    const dressed = this.#isFaded ? ownSprites.map((sprite) => this.#fade(sprite)) : ownSprites;
    if (dressed === sprites) this.#dressedSprites.delete(sprites);
    else this.#dressedSprites.set(sprites, dressed);
    return dressed;
  }

  #fade(sprite: Sprite): Sprite {
    const faded = this.#fadedSprites.get(sprite) ?? { ...sprite, opacity: (sprite.opacity ?? 1) * FADED_OPACITY };
    this.#fadedSprites.set(sprite, faded);
    return faded;
  }

  #dressChanged(
    redrawnFurniture: readonly RedrawnFurniture[],
    changedHolders: readonly HolderReference[],
  ): readonly Exchange[] {
    const exchanges = redrawnFurniture.map(({ kind, placed, previousSprites }) =>
      this.#planExchange({ kind, id: placed.furniture.id }, previousSprites, placed.sprites),
    );
    for (const { id, kind } of changedHolders) {
      if (kind === 'avatar') continue;
      const sprites = this.#options.furnishings.findSprites({ kind, id });
      exchanges.push(this.#planExchange({ kind, id }, sprites, sprites));
    }
    return exchanges;
  }

  #planExchange(
    furniture: FurnitureReference,
    previousSprites: readonly Sprite[],
    sprites: readonly Sprite[],
  ): Exchange {
    const previous = this.#dressedSprites.get(previousSprites) ?? previousSprites;
    return { previous, dressed: this.#dress(furniture, sprites) };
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
