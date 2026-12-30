import type { FurnitureReference } from '@volt/world';
import type { HighlightColor, Sprite } from '../sprite.ts';

interface Highlight {
  readonly furniture: readonly FurnitureReference[];
  readonly color: HighlightColor;
}

const canTakeColor = ({ images }: Sprite): boolean => images.every(({ blend }) => blend === 'normal');

export class Highlights {
  readonly #highlights = new Set<Highlight>();
  #colors = { floor: new Map<number, HighlightColor>(), wall: new Map<number, HighlightColor>() };
  readonly #coloredSprites = new WeakMap<Sprite, Sprite>();
  readonly #onChange: () => void;

  constructor(onChange: () => void) {
    this.#onChange = onChange;
  }

  readonly show = (furniture: readonly FurnitureReference[], color: HighlightColor): (() => void) => {
    const highlight = { furniture, color };
    this.#highlights.add(highlight);
    this.#chooseColors();
    return () => {
      if (this.#highlights.delete(highlight)) this.#chooseColors();
    };
  };

  apply({ id, kind }: FurnitureReference, sprites: readonly Sprite[]): readonly Sprite[] {
    const highlight = this.#colors[kind].get(id);
    if (!highlight) return sprites;
    return sprites.map((sprite) => (sprite.owner && canTakeColor(sprite) ? this.#color(sprite, highlight) : sprite));
  }

  #chooseColors(): void {
    this.#colors = { floor: new Map(), wall: new Map() };
    for (const { color, furniture } of this.#highlights) {
      for (const { id, kind } of furniture) this.#colors[kind].set(id, color);
    }
    this.#onChange();
  }

  #color(sprite: Sprite, highlight: HighlightColor): Sprite {
    const knownSprite = this.#coloredSprites.get(sprite);
    if (knownSprite?.highlight === highlight) return knownSprite;
    const coloredSprite = { ...sprite, highlight };
    this.#coloredSprites.set(sprite, coloredSprite);
    return coloredSprite;
  }
}
