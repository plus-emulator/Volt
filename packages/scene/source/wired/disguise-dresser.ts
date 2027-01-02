import { type Disguise, type Disguises, type Highlight, type HolderReference, isFading, readFade } from '@volt/world';
import { findFrameStart, readClockFrame } from '../animation-clock.ts';
import type { Dresser } from '../dressers.ts';
import type { Sprite } from '../sprite.ts';
import { HIGHLIGHT_GLOWS } from './highlight-glows.ts';
import { Silhouettes } from './silhouettes.ts';

interface DisguisedSprites {
  readonly disguise: Disguise;
  readonly visibility: number;
  readonly strength: number;
  readonly sprites: readonly Sprite[];
}

const FULL_STRENGTH = 100;
const PULSE_MILLISECONDS = 1000;
const DEPTH_STEP = 0.0005;

const readStrength = (
  { pulseStartedAt, strength }: Pick<Highlight, 'pulseStartedAt' | 'strength'>,
  now: number,
): number => {
  const share = readFade(strength, now) / FULL_STRENGTH;
  if (pulseStartedAt === undefined) return share;
  return (share * (1 - Math.cos(((now - pulseStartedAt) / PULSE_MILLISECONDS) * Math.PI * 2))) / 2;
};

const findNextChange = ({ highlight, transparency }: Disguise, now: number): number => {
  if (isFading(transparency, now) || (highlight && isFading(highlight.strength, now))) return now;
  const isPulsing = highlight?.pulseStartedAt !== undefined && highlight.strength.to > 0;
  return isPulsing ? findFrameStart(readClockFrame(now) + 1) : Number.POSITIVE_INFINITY;
};

export class DisguiseDresser implements Dresser {
  readonly canDressFurniture = true;
  readonly #disguises: Disguises;
  readonly #silhouettes = new Silhouettes();
  readonly #disguisedSprites = new WeakMap<readonly Sprite[], DisguisedSprites>();
  #now = 0;
  #changingHolders: readonly HolderReference[] = [];
  #changedHolders: readonly HolderReference[] = [];
  #nextChangeAt = Number.POSITIVE_INFINITY;

  constructor(disguises: Disguises) {
    this.#disguises = disguises;
  }

  get canDressAvatars(): boolean {
    return this.#disguises.all.some(({ holder }) => holder.kind === 'avatar');
  }

  get nextChangeAt(): number {
    return this.#nextChangeAt;
  }

  get changedHolders(): readonly HolderReference[] {
    return this.#changedHolders;
  }

  prepare(now: number): void {
    this.#now = now;
    this.#changedHolders = this.#nextChangeAt <= now ? this.#changingHolders : [];
    this.#nextChangeAt = Number.POSITIVE_INFINITY;
    const changingHolders: HolderReference[] = [];
    for (const disguise of this.#disguises.all) {
      const nextChangeAt = findNextChange(disguise, now);
      if (nextChangeAt === Number.POSITIVE_INFINITY) continue;
      changingHolders.push(disguise.holder);
      this.#nextChangeAt = Math.min(this.#nextChangeAt, nextChangeAt);
    }
    this.#changingHolders = changingHolders;
  }

  dress(holder: HolderReference, sprites: readonly Sprite[]): readonly Sprite[] {
    const disguise = this.#disguises.find(holder);
    if (!disguise) return sprites;
    const { highlight, isClickThrough, transparency } = disguise;
    const visibility = 1 - readFade(transparency, this.#now) / FULL_STRENGTH;
    const strength = highlight ? readStrength(highlight, this.#now) : 0;
    const known = this.#disguisedSprites.get(sprites);
    if (known?.disguise === disguise && known.visibility === visibility && known.strength === strength) {
      return known.sprites;
    }
    const disguisedSprites = (highlight ? this.#shine(highlight, strength, sprites) : sprites).map((sprite) => ({
      ...sprite,
      opacity: visibility,
      isClickThrough: isClickThrough || sprite.isClickThrough === true,
    }));
    this.#disguisedSprites.set(sprites, { disguise, visibility, strength, sprites: disguisedSprites });
    return disguisedSprites;
  }

  #shine({ color, style }: Highlight, alpha: number, sprites: readonly Sprite[]): readonly Sprite[] {
    const [farthest, ...nearer] = sprites
      .filter(({ images, isClickThrough, owner }) => owner !== undefined && !isClickThrough && images.length > 0)
      .toSorted((first, second) => second.depth - first.depth);
    if (alpha === 0 || !farthest) return sprites;
    const nearest = nearer.at(-1) ?? farthest;
    const glows = HIGHLIGHT_GLOWS[style].flatMap((glow, layer): readonly Sprite[] => {
      const silhouette = this.#silhouettes.draw([farthest, ...nearer], glow);
      if (!silhouette) return [];
      const depth = glow.isInFront ? nearest.depth - DEPTH_STEP : farthest.depth + DEPTH_STEP * (2 - layer);
      const tint = glow.color ?? color;
      return [{ ...farthest, depth, images: [{ ...silhouette, tint, alpha, blend: 'normal' }], isClickThrough: true }];
    });
    return [...sprites, ...glows];
  }
}
