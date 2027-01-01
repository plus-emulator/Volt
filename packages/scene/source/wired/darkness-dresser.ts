import { type Cinematic, type Darkness, type HolderReference, isFading, readFade } from '@volt/world';
import type { DarkArea } from '../dark-area.ts';
import type { Dresser } from '../dressers.ts';
import type { Point } from '../projection.ts';
import type { Sprite } from '../sprite.ts';

export interface HolderPlace {
  readonly foot: Point;
  readonly center: Point;
}

interface LitSprites {
  readonly ownLight: number;
  readonly sprites: readonly Sprite[];
}

export type HolderLocator = (holder: HolderReference) => HolderPlace | undefined;

const PIXELS_PER_TILE = 64 * Math.SQRT1_2;
const NOWHERE: Point = { x: 0, y: 0 };
const NO_RADIUS: Point = { x: 0.001, y: 0.001 };

const measureLight = ({ center, edge, radius }: DarkArea, { x, y }: Point): number => {
  const distance = Math.hypot((x - center.x) / radius.x, (y - center.y) / radius.y);
  const share = Math.min(Math.max((distance - edge) / (1 - edge), 0), 1);
  return 1 - share ** 3 * (share * (share * 6 - 15) + 10);
};

const measureArea = (darkness: Darkness, now: number, place: HolderPlace | undefined): DarkArea => {
  const { isFlat } = darkness;
  const radius = readFade(darkness.radius, now) * PIXELS_PER_TILE;
  return {
    depth: readFade(darkness.depth, now),
    edge: readFade(darkness.edge, now),
    center: (isFlat ? place?.foot : place?.center) ?? NOWHERE,
    radius: place ? { x: radius, y: isFlat ? radius / 2 : radius } : NO_RADIUS,
  };
};

const listMeasures = ({ center, depth, edge, radius }: DarkArea): readonly number[] => [
  depth,
  edge,
  center.x,
  center.y,
  radius.x,
  radius.y,
];

const isSameArea = (first: DarkArea, second: DarkArea): boolean => {
  const measures = listMeasures(second);
  return listMeasures(first).every((measure, place) => measure === measures[place]);
};

export class DarknessDresser implements Dresser {
  readonly canDressFurniture = true;
  readonly #cinematic: Cinematic;
  readonly #locate: HolderLocator;
  readonly #litSprites = new WeakMap<readonly Sprite[], LitSprites>();
  #darkArea: DarkArea | undefined;
  #hasNewDress = false;
  #nextChangeAt = Number.POSITIVE_INFINITY;

  constructor(cinematic: Cinematic, locate: HolderLocator) {
    this.#cinematic = cinematic;
    this.#locate = locate;
  }

  get canDressAvatars(): boolean {
    const { litHolders = 'none', target } = this.#cinematic.darkness ?? {};
    const isLit = litHolders === 'near' || (litHolders === 'target' && target?.kind === 'avatar');
    return isLit && this.#darkArea !== undefined;
  }

  get nextChangeAt(): number {
    return this.#nextChangeAt;
  }

  get darkArea(): DarkArea | undefined {
    return this.#darkArea;
  }

  get hasNewDress(): boolean {
    return this.#hasNewDress;
  }

  prepare(now: number): void {
    const { darkness } = this.#cinematic;
    const previousArea = this.#darkArea;
    this.#nextChangeAt = darkness && isFading(darkness.depth, now) ? now : Number.POSITIVE_INFINITY;
    this.#darkArea = darkness && this.#measureArea(darkness, now);
    const canChangeDress = darkness?.litHolders === 'near' || !previousArea || !this.#darkArea;
    this.#hasNewDress = canChangeDress && this.#darkArea !== previousArea;
  }

  dress(holder: HolderReference, sprites: readonly Sprite[]): readonly Sprite[] {
    const ownLight = this.#darkArea ? this.#findOwnLight(holder, this.#darkArea) : 0;
    if (ownLight <= 0) return sprites;
    const known = this.#litSprites.get(sprites);
    if (known?.ownLight === ownLight) return known.sprites;
    const litSprites = sprites.map((sprite) => ({ ...sprite, ownLight }));
    this.#litSprites.set(sprites, { ownLight, sprites: litSprites });
    return litSprites;
  }

  #measureArea(darkness: Darkness, now: number): DarkArea | undefined {
    if (darkness.depth.to === 0 && !isFading(darkness.depth, now)) return undefined;
    const darkArea = measureArea(darkness, now, darkness.target && this.#locate(darkness.target));
    return this.#darkArea && isSameArea(darkArea, this.#darkArea) ? this.#darkArea : darkArea;
  }

  #findOwnLight(holder: HolderReference, darkArea: DarkArea): number {
    const { litHolders = 'none', target } = this.#cinematic.darkness ?? {};
    if (!target || litHolders === 'none') return 0;
    if (litHolders === 'target') return Number(holder.kind === target.kind && holder.id === target.id);
    const place = this.#locate(holder);
    return place ? measureLight(darkArea, place.foot) : 0;
  }
}
