import type { FurnitureReference, HolderReference } from '@volt/world';
import type { CastMember } from '../avatar/avatar-cast.ts';
import type { HighlightColor, Sprite } from '../sprite.ts';

interface Highlight {
  readonly holders: readonly HolderReference[];
  readonly color: HighlightColor;
}

const canTakeColor = ({ images }: Sprite): boolean => images.every(({ blend }) => blend === 'normal');

const PLAYER_ALPHA = 0.8;

const fade = (sprite: Sprite): Sprite => ({
  ...sprite,
  images: sprite.images.map((image) => ({ ...image, alpha: image.alpha * PLAYER_ALPHA })),
});

const createColors = () => ({
  avatar: new Map<number, HighlightColor>(),
  floor: new Map<number, HighlightColor>(),
  wall: new Map<number, HighlightColor>(),
});

export class Highlights {
  readonly #highlights = new Set<Highlight>();
  #colors = createColors();
  readonly #coloredSprites = new WeakMap<Sprite, Sprite>();
  readonly #onChange: () => void;

  constructor(onChange: () => void) {
    this.#onChange = onChange;
  }

  readonly show = (holders: readonly HolderReference[], color: HighlightColor): (() => void) => {
    const highlight = { holders, color };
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

  applyToAvatars(members: IteratorObject<CastMember>): IteratorObject<CastMember> {
    if (this.#colors.avatar.size === 0) return members;
    return members.map((member) => {
      const color = this.#colors.avatar.get(member.roomIndex);
      if (!color) return member;
      const { avatar, position, roomIndex, sprites } = member;
      const isPlayer = avatar.kind === 'player';
      const light = (sprite: Sprite): Sprite => ({
        ...(isPlayer ? fade(sprite) : sprite),
        highlight: color,
      });
      return { avatar, position, roomIndex, sprites: sprites.map((sprite) => (sprite.owner ? light(sprite) : sprite)) };
    });
  }

  #chooseColors(): void {
    this.#colors = createColors();
    for (const { color, holders } of this.#highlights) {
      for (const { id, kind } of holders) this.#colors[kind].set(id, color);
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
