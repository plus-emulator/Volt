import type { FurnitureReference, HolderReference } from '@volt/world';
import type { CastMember } from './avatar/avatar-cast.ts';
import type { DarkArea } from './dark-area.ts';
import type { Sprite } from './sprite.ts';

export const DEPTH_STEP = 0.0005;

export interface Dresser {
  readonly canDressFurniture: boolean;
  readonly canDressAvatars: boolean;
  readonly nextChangeAt: number;
  readonly darkArea?: DarkArea | undefined;
  readonly hasNewDress?: boolean;
  readonly changedHolders?: readonly HolderReference[];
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

  get hasNewDress(): boolean {
    return this.#furnitureDressers.some(({ hasNewDress }) => hasNewDress);
  }

  get changedHolders(): readonly HolderReference[] {
    return this.#furnitureDressers.flatMap(({ changedHolders = [] }) => changedHolders);
  }

  prepare(now: number): void {
    for (const dresser of this.#dressers) dresser.prepare(now);
  }

  dressFurniture(furniture: FurnitureReference, sprites: readonly Sprite[]): readonly Sprite[] {
    return dressWith(this.#furnitureDressers, furniture, sprites);
  }

  dressAvatars(members: readonly CastMember[]): readonly CastMember[] {
    const dressers = this.#dressers.filter(({ canDressAvatars }) => canDressAvatars);
    if (dressers.length === 0) return members;
    return members.map((member) => {
      const { position, roomIndex, sprites } = member;
      const dressed = dressWith(dressers, { kind: 'avatar', id: roomIndex }, sprites);
      return dressed === sprites ? member : { position, roomIndex, sprites: dressed };
    });
  }
}
