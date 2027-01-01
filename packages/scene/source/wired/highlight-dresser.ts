import type { HolderReference } from '@volt/world';
import { mergeImages } from '../avatar/merge-images.ts';
import { ChangedFrames } from '../changed-frames.ts';
import type { Dresser } from '../dressers.ts';
import type { Highlights } from '../highlights.ts';
import type { HighlightLook, Sprite, SpriteImage } from '../sprite.ts';
import { chooseLooks } from './choose-looks.ts';
import { filterFrame } from './filter-frame.ts';
import { listFilters, nameLooks } from './highlight-filters.ts';

interface HighlightedSprite {
  readonly name: string;
  readonly sprite: Sprite;
}

const WHITE = 0xffffff;

const isPlain = ({ blend }: SpriteImage): boolean => blend === 'normal';

const mergePlain = (images: readonly SpriteImage[]): readonly SpriteImage[] => {
  const plain = images.filter(isPlain);
  return plain.length > 1 ? [mergeImages(plain), ...images.filter((image) => !isPlain(image))] : images;
};

export class HighlightDresser implements Dresser {
  readonly canDressFurniture = true;
  readonly nextChangeAt = Number.POSITIVE_INFINITY;
  readonly #highlights: Highlights;
  readonly #frames = new ChangedFrames();
  #looks: ReturnType<typeof chooseLooks>;
  readonly #mergedImages = new WeakMap<readonly SpriteImage[], readonly SpriteImage[]>();
  readonly #highlightedSprites = new WeakMap<Sprite, HighlightedSprite>();

  constructor(highlights: Highlights) {
    this.#highlights = highlights;
    this.#looks = chooseLooks(highlights.shown);
    highlights.subscribe(() => {
      this.#looks = chooseLooks(highlights.shown);
    });
  }

  get hasHolders(): boolean {
    return this.#highlights.shown.size > 0;
  }

  readonly prepare = (): void => undefined;

  dress(holder: HolderReference, sprites: readonly Sprite[]): readonly Sprite[] {
    const looks = this.#looks[holder.kind].get(holder.id);
    if (!looks) return sprites;
    if (holder.kind !== 'avatar') return sprites.map((sprite) => this.#highlight(sprite, looks));
    return sprites.map((sprite) => {
      const isBody = sprite.owner !== undefined && !sprite.isClickThrough && !sprite.isMark;
      return isBody ? this.#highlight(sprite, looks, this.#merge(sprite.images)) : sprite;
    });
  }

  #highlight(sprite: Sprite, looks: ReadonlySet<HighlightLook>, images = sprite.images): Sprite {
    const name = nameLooks(looks);
    const known = this.#highlightedSprites.get(sprite);
    if (known?.name === name) return known.sprite;
    const highlighted = { ...sprite, images: images.map((image) => this.#filter(image, name, looks)) };
    this.#highlightedSprites.set(sprite, { name, sprite: highlighted });
    return highlighted;
  }

  #filter(image: SpriteImage, name: string, looks: ReadonlySet<HighlightLook>): SpriteImage {
    if (!isPlain(image)) return image;
    const frame = this.#frames.find(image.frame, `${name} ${image.tint}`, () => filterFrame(image, listFilters(looks)));
    return { ...image, frame, tint: WHITE };
  }

  #merge(images: readonly SpriteImage[]): readonly SpriteImage[] {
    const merged = this.#mergedImages.get(images) ?? mergePlain(images);
    this.#mergedImages.set(images, merged);
    return merged;
  }
}
