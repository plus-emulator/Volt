import type { Avatar } from '@volt/world';
import type { SpriteImage } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';
import type { HabbiconArt } from './habbicon-art.ts';

const SHOWN_MILLISECONDS = 3000;
const APPEAR_MILLISECONDS = 180;
const VANISH_MILLISECONDS = 350;
const RISE = 12;
const BOTTOM = -91;
const LAYING_DROP = 45;
const FACING_RIGHT = new Set([0, 1, 2]);

interface ShownHabbicon {
  readonly art: HabbiconArt;
  readonly startedAt: number;
}

interface PlacedStep {
  readonly asset: SpriteAsset;
  readonly endsAt: number;
}

const findStep = ({ still, steps }: HabbiconArt, elapsed: number): PlacedStep => {
  const duration = steps.reduce((total, { milliseconds }) => total + milliseconds, 0);
  if (duration === 0) return { asset: still, endsAt: Number.POSITIVE_INFINITY };
  let endsAt = elapsed - (elapsed % duration);
  for (const { asset, milliseconds } of steps) {
    endsAt += milliseconds;
    if (elapsed < endsAt) return { asset, endsAt };
  }
  return { asset: still, endsAt };
};

export class AvatarHabbicon {
  #waiting: HabbiconArt | undefined;
  #shown: ShownHabbicon | undefined;

  show(art: HabbiconArt): void {
    this.#waiting = art;
  }

  update(now: number): void {
    if (this.#waiting) this.#shown = { art: this.#waiting, startedAt: now };
    else if (this.#shown && now >= this.#shown.startedAt + SHOWN_MILLISECONDS) this.#shown = undefined;
    this.#waiting = undefined;
  }

  place({ bodyRotation, posture }: Avatar, now: number): readonly SpriteImage[] {
    if (!this.#shown) return [];
    const { art, startedAt } = this.#shown;
    const elapsed = now - startedAt;
    const appeared = Math.min(1, elapsed / APPEAR_MILLISECONDS);
    const { asset } = findStep(art, elapsed);
    return [
      {
        ...asset,
        offsetY: asset.offsetY + BOTTOM + Math.round((1 - appeared) * RISE) + (posture === 'lay' ? LAYING_DROP : 0),
        isFlipped: art.isFacingLeft && FACING_RIGHT.has(bodyRotation),
        tint: 0xffffff,
        alpha: Math.min(appeared, (SHOWN_MILLISECONDS - elapsed) / VANISH_MILLISECONDS),
        blend: 'normal',
      },
    ];
  }

  findNextChange(now: number): number {
    if (!this.#shown) return Number.POSITIVE_INFINITY;
    const { art, startedAt } = this.#shown;
    const elapsed = now - startedAt;
    const vanishesAt = SHOWN_MILLISECONDS - VANISH_MILLISECONDS;
    if (elapsed < APPEAR_MILLISECONDS || elapsed >= vanishesAt) return now;
    return startedAt + Math.min(vanishesAt, findStep(art, elapsed).endsAt);
  }
}
