import type { HolderReference } from '@volt/world';
import type { CastMember } from './avatar/avatar-cast.ts';
import type { DarkArea } from './dark-area.ts';
import type { Furnishings } from './furniture/furnishings.ts';
import type { Sprite } from './sprite.ts';

export interface Dresser {
  readonly canDressFurniture: boolean;
  readonly nextChangeAt: number;
  readonly darkArea?: DarkArea | undefined;
  readonly prepare: (now: number) => void;
  readonly dress: (holder: HolderReference, sprites: readonly Sprite[]) => readonly Sprite[];
}

const dressWith = (
  dressers: readonly Dresser[],
  holder: HolderReference,
  sprites: readonly Sprite[],
): readonly Sprite[] => dressers.reduce((dressed, dresser) => dresser.dress(holder, dressed), sprites);

export class Dressers {
  readonly #dressers: Dresser[] = [];
  readonly #furnitureDressers: Dresser[] = [];

  get nextChangeAt(): number {
    return Math.min(...this.#dressers.map((dresser) => dresser.nextChangeAt));
  }

  get darkArea(): DarkArea | undefined {
    return this.#dressers.find(({ darkArea }) => darkArea)?.darkArea;
  }

  add(dresser: Dresser): void {
    this.#dressers.push(dresser);
    if (dresser.canDressFurniture) this.#furnitureDressers.push(dresser);
  }

  prepare(now: number): boolean {
    const { darkArea } = this;
    const hasNewDress = this.#furnitureDressers.some(({ nextChangeAt }) => nextChangeAt <= now);
    for (const dresser of this.#dressers) dresser.prepare(now);
    return hasNewDress || this.darkArea !== darkArea;
  }

  dressFurniture(furnishings: Furnishings): readonly Sprite[] {
    const dressed: Sprite[] = [];
    const dressers = this.#furnitureDressers;
    for (const kind of ['floor', 'wall'] as const) {
      for (const { furniture, sprites } of furnishings[kind].placedFurniture) {
        const shownSprites = dressers.length > 0 ? dressWith(dressers, { kind, id: furniture.id }, sprites) : sprites;
        for (const sprite of shownSprites) dressed.push(sprite);
      }
    }
    return dressed;
  }

  dressAvatars(members: IteratorObject<CastMember>): IteratorObject<CastMember> {
    if (this.#dressers.length === 0) return members;
    return members.map(({ position, roomIndex, sprites }) => ({
      position,
      roomIndex,
      sprites: dressWith(this.#dressers, { kind: 'avatar', id: roomIndex }, sprites),
    }));
  }
}
