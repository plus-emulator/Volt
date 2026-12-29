import type { FurnitureReference, HolderReference } from '@volt/world';
import type { CastMember } from './avatar/avatar-cast.ts';
import type { DarkArea } from './dark-area.ts';
import type { PlacedFurniture } from './furniture/furniture-display.ts';
import type { Sprite } from './sprite.ts';

export interface Dresser {
  readonly nextChangeAt: number;
  readonly darkArea?: DarkArea | undefined;
  readonly prepare: (now: number) => void;
  readonly dress: (holder: HolderReference, sprites: readonly Sprite[]) => readonly Sprite[];
}

export class Dressers {
  readonly #dressers: Dresser[] = [];

  get nextChangeAt(): number {
    return Math.min(...this.#dressers.map((dresser) => dresser.nextChangeAt));
  }

  get darkArea(): DarkArea | undefined {
    return this.#dressers.find(({ darkArea }) => darkArea)?.darkArea;
  }

  add(dresser: Dresser): void {
    this.#dressers.push(dresser);
  }

  prepare(now: number): void {
    for (const dresser of this.#dressers) dresser.prepare(now);
  }

  dressFurniture(
    kind: FurnitureReference['kind'],
    placedFurniture: IteratorObject<PlacedFurniture>,
  ): IteratorObject<Sprite> {
    if (this.#dressers.length === 0) return placedFurniture.flatMap(({ sprites }) => sprites);
    return placedFurniture.flatMap(({ furniture, sprites }) => this.#dress({ kind, id: furniture.id }, sprites));
  }

  dressAvatars(members: IteratorObject<CastMember>): IteratorObject<CastMember> {
    if (this.#dressers.length === 0) return members;
    return members.map(({ position, roomIndex, sprites }) => ({
      position,
      roomIndex,
      sprites: this.#dress({ kind: 'avatar', id: roomIndex }, sprites),
    }));
  }

  #dress(holder: HolderReference, sprites: readonly Sprite[]): readonly Sprite[] {
    return this.#dressers.reduce((dressed, dresser) => dresser.dress(holder, dressed), sprites);
  }
}
