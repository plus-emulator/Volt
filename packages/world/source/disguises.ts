import { type Easing, type Fade, NO_FADE, startFade } from './fade.ts';
import { type HolderReference, nameHolder } from './holder.ts';
import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export type HighlightStyle = 'outline' | 'softGlow' | 'darken' | 'tint' | 'brighten' | 'neon';

export interface Highlight {
  readonly style: HighlightStyle;
  readonly color: number;
  readonly strength: Fade;
  readonly pulseStartedAt: number | undefined;
}

export interface Disguise {
  readonly holder: HolderReference;
  readonly transparency: Fade;
  readonly isClickThrough: boolean;
  readonly highlight: Highlight | undefined;
}

export interface FadeOrder {
  readonly transparency: number;
  readonly isClickThrough: boolean;
  readonly easing: Easing;
}

export interface HighlightOrder extends Pick<Highlight, 'style' | 'color'> {
  readonly strength: number;
  readonly isPulsing: boolean;
  readonly easing: Easing;
}

const UNDISGUISED: Omit<Disguise, 'holder'> = { transparency: NO_FADE, isClickThrough: false, highlight: undefined };

const FADE_MILLISECONDS = 500;

export class Disguises extends Subscribable {
  readonly #disguises = new Map<string, Disguise>();

  constructor(room: Room) {
    super();
    room.subscribe((change) => {
      if (change.kind === 'cleared') this.#disguises.clear();
      if (change.kind === 'furniture' && !room.findFurniture(change.furniture)) this.#forget(change.furniture);
      if (change.kind === 'avatar' && !room.avatars.has(change.roomIndex)) {
        this.#forget({ kind: 'avatar', id: change.roomIndex });
      }
    });
  }

  get all(): IteratorObject<Disguise> {
    return this.#disguises.values();
  }

  find(holder: HolderReference): Disguise | undefined {
    return this.#disguises.get(nameHolder(holder));
  }

  fade(holders: readonly HolderReference[], order: FadeOrder, now: number): void {
    const { easing, isClickThrough, transparency } = order;
    this.#change(holders, (disguise) => ({
      ...disguise,
      isClickThrough,
      transparency: startFade(disguise.transparency, transparency, {
        easing,
        now,
        milliseconds: FADE_MILLISECONDS,
      }),
    }));
  }

  highlight(holders: readonly HolderReference[], order: HighlightOrder, now: number): void {
    const { color, easing, isPulsing, strength, style } = order;
    this.#change(holders, (disguise) => ({
      ...disguise,
      highlight: {
        style,
        color,
        strength: startFade(disguise.highlight?.strength ?? NO_FADE, strength, {
          easing: isPulsing ? 'instant' : easing,
          milliseconds: FADE_MILLISECONDS,
          now,
        }),
        pulseStartedAt: isPulsing ? now : undefined,
      },
    }));
  }

  #change(holders: readonly HolderReference[], disguiseAgain: (disguise: Disguise) => Disguise): void {
    for (const holder of holders) {
      const name = nameHolder(holder);
      this.#disguises.set(name, disguiseAgain(this.#disguises.get(name) ?? { holder, ...UNDISGUISED }));
    }
    this.announce();
  }

  #forget(holder: HolderReference): void {
    this.#disguises.delete(nameHolder(holder));
  }
}
