import type { FurnitureReference } from '@volt/world';
import type { HighlightColor, Sprite } from '../sprite.ts';

interface Highlight {
  readonly furniture: readonly FurnitureReference[];
  readonly color: HighlightColor;
}

const canTakeColor = ({ images }: Sprite): boolean => images.every(({ blend }) => blend === 'normal');

export class Highlights {
  readonly #highlights = new Set<Highlight>();
  readonly #coloredSprites = new WeakMap<Sprite, Sprite>();
  readonly #onChange: () => void;

  constructor(onChange: () => void) {
    this.#onChange = onChange;
  }

  readonly show = (furniture: readonly FurnitureReference[], color: HighlightColor): (() => void) => {
    const highlight = { furniture, color };
    this.#highlights.add(highlight);
    this.#onChange();
    return () => {
      if (this.#highlights.delete(highlight)) this.#onChange();
    };
  };

  apply(sprites: readonly Sprite[]): readonly Sprite[] {
    if (this.#highlights.size === 0) return sprites;
    const colors = { floor: new Map<number, HighlightColor>(), wall: new Map<number, HighlightColor>() };
    for (const { color, furniture } of this.#highlights) {
      for (const { id, kind } of furniture) colors[kind].set(id, color);
    }
    return sprites.map((sprite) => {
      const { owner } = sprite;
      const highlight = owner && owner.kind !== 'avatar' ? colors[owner.kind].get(owner.id) : undefined;
      return highlight && canTakeColor(sprite) ? this.#color(sprite, highlight) : sprite;
    });
  }

  #color(sprite: Sprite, highlight: HighlightColor): Sprite {
    const knownSprite = this.#coloredSprites.get(sprite);
    if (knownSprite?.highlight === highlight) return knownSprite;
    const coloredSprite = { ...sprite, highlight };
    this.#coloredSprites.set(sprite, coloredSprite);
    return coloredSprite;
  }
}
