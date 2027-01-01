import type { HolderReference } from '@volt/world';
import type { Dresser } from '../dressers.ts';
import type { Sprite } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';

const DEPTH_STEP = 0.0005;
const SHOWN_MILLISECONDS = 1000;
const FRAME_MILLISECONDS = 1000 / 24;
const PLACE = { offsetX: -20, offsetY: -80 };

interface ShownExperience {
  readonly bubble: SpriteAsset;
  readonly startedAt: number | undefined;
}

export class ExperienceDresser implements Dresser {
  readonly canDressFurniture = false;
  readonly #shown = new Map<number, ShownExperience>();
  #now = 0;

  get canDressAvatars(): boolean {
    return this.#shown.size > 0;
  }

  get nextChangeAt(): number {
    return this.#shown.size > 0 ? this.#now + FRAME_MILLISECONDS : Number.POSITIVE_INFINITY;
  }

  show(roomIndex: number, bubble: SpriteAsset): void {
    this.#shown.set(roomIndex, { bubble, startedAt: undefined });
  }

  clear(): void {
    this.#shown.clear();
  }

  prepare(now: number): void {
    this.#now = now;
    for (const [roomIndex, { bubble, startedAt = now }] of this.#shown) {
      if (now >= startedAt + SHOWN_MILLISECONDS) this.#shown.delete(roomIndex);
      else this.#shown.set(roomIndex, { bubble, startedAt });
    }
  }

  dress({ id, kind }: HolderReference, sprites: readonly Sprite[]): readonly Sprite[] {
    const shown = kind === 'avatar' ? this.#shown.get(id) : undefined;
    const body = shown && sprites.find(({ owner }) => owner?.kind === 'avatar');
    if (!body) return sprites;
    const { bubble, startedAt = this.#now } = shown;
    const alpha = Math.sin(((this.#now - startedAt) / SHOWN_MILLISECONDS) * Math.PI);
    const image = { ...bubble, ...PLACE, tint: 0xffffff, alpha, blend: 'normal' } as const;
    return [...sprites, { ...body, depth: body.depth - DEPTH_STEP, images: [image] }];
  }
}
