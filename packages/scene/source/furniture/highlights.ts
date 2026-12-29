import type { FurnitureReference } from '@volt/world';
import type { HighlightColor, Sprite } from '../sprite.ts';

interface Highlight {
  readonly furniture: readonly FurnitureReference[];
  readonly color: HighlightColor;
}

const nameFurniture = ({ id, kind }: FurnitureReference): string => `${kind}:${id}`;

export class Highlights {
  readonly #highlights = new Set<Highlight>();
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
    const colors = new Map(
      [...this.#highlights].flatMap(({ color, furniture }) =>
        furniture.map((reference) => [nameFurniture(reference), color]),
      ),
    );
    return sprites.map((sprite) => {
      const { owner } = sprite;
      const highlight = owner && owner.kind !== 'avatar' ? colors.get(nameFurniture(owner)) : undefined;
      return highlight ? { ...sprite, highlight } : sprite;
    });
  }
}
