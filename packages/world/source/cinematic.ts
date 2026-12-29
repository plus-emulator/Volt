import type {
  CinematicAim,
  CinematicRules,
  Darkness,
  DarknessOrder,
  EffectOrder,
  ScreenEffect,
  SpeechCard,
} from './cinematic-parts.ts';
import { type Fade, type FadeTiming, holdFade, NO_FADE, startFade } from './fade.ts';
import { type HolderReference, nameHolder } from './holder.ts';
import type { Room } from './room.ts';

const APPEAR_MILLISECONDS = 200;
const CLEAR_MILLISECONDS = 1000;
const CONTROLLED_EFFECTS = new Set<ScreenEffect['name']>(['dizziness', 'flash', 'blur']);

const evenly = (milliseconds: number, now: number): FadeTiming => ({ easing: 'even', milliseconds, now });

const endEffect = (effect: ScreenEffect, milliseconds: number, now: number): ScreenEffect => ({
  ...effect,
  strength: startFade(effect.strength, 0, evenly(milliseconds, now)),
  endsAt: now + milliseconds,
});

const darken = (previous: Darkness | undefined, order: DarknessOrder, now: number): Darkness => {
  const { depth, edge, isFlat, litHolders, milliseconds, radius, target } = order;
  const timing = evenly(milliseconds, now);
  return {
    isFlat,
    litHolders,
    target,
    depth: startFade(previous?.depth ?? NO_FADE, depth, timing),
    radius: startFade(previous?.radius ?? holdFade(radius), radius, timing),
    edge: startFade(previous?.edge ?? holdFade(edge), edge, timing),
  };
};

export class Cinematic {
  readonly #listeners = new Set<() => void>();
  #hasStarted = false;
  #rules: CinematicRules | undefined;
  #zoomSteps = NO_FADE;
  #aim: CinematicAim | undefined;
  #shake = NO_FADE;
  #effects: readonly ScreenEffect[] = [];
  #darkness: Darkness | undefined;
  #speechCards: readonly SpeechCard[] = [];

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind === 'cleared' && this.#hasStarted) this.#reset();
    });
  }

  get hasStarted(): boolean {
    return this.#hasStarted;
  }

  get rules(): CinematicRules | undefined {
    return this.#rules;
  }

  get zoomSteps(): Fade {
    return this.#zoomSteps;
  }

  get aim(): CinematicAim | undefined {
    return this.#aim;
  }

  get shake(): Fade {
    return this.#shake;
  }

  get effects(): readonly ScreenEffect[] {
    return this.#effects;
  }

  get darkness(): Darkness | undefined {
    return this.#darkness;
  }

  get speechCards(): readonly SpeechCard[] {
    return this.#speechCards;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  start(rules: CinematicRules): void {
    this.#rules = rules;
    this.#notify();
  }

  stop(milliseconds: number, now: number): void {
    this.#speechCards = [];
    if (this.#rules) {
      this.zoomTo(1, milliseconds, now);
      this.#rules = undefined;
      this.#aim = undefined;
      this.#shake = NO_FADE;
      this.#effects = this.#effects.filter(({ name }) => !CONTROLLED_EFFECTS.has(name));
    }
    this.#notify();
  }

  zoomTo(zoom: number, milliseconds: number, now: number): void {
    if (!this.#rules) return;
    this.#zoomSteps = startFade(this.#zoomSteps, Math.log2(zoom), evenly(milliseconds, now));
    this.#notify();
  }

  aimAt(aim: CinematicAim): void {
    if (!this.#rules) return;
    this.#aim = aim;
    this.#notify();
  }

  shakeFor(milliseconds: number, strength: number, now: number): void {
    if (!this.#rules) return;
    this.#shake = { from: strength, to: 0, startedAt: now, easing: 'even', milliseconds };
    this.#notify();
  }

  showEffect({ hasShake, milliseconds, name, strength }: EffectOrder, now: number): void {
    if (CONTROLLED_EFFECTS.has(name) && !this.#rules) return;
    const previous = this.#effects.find((effect) => effect.name === name);
    const others = this.#effects.filter((effect) => effect !== previous && effect.endsAt > now);
    if (strength > 0) {
      const appearing = evenly(APPEAR_MILLISECONDS, now);
      const shown = { name, hasShake, startedAt: now, endsAt: now + (milliseconds || Number.POSITIVE_INFINITY) };
      others.push({ ...shown, strength: startFade(previous?.strength ?? NO_FADE, strength, appearing) });
    } else if (previous) others.push(endEffect(previous, milliseconds, now));
    this.#effects = others;
    this.#notify();
  }

  clearEffects(now: number, milliseconds = CLEAR_MILLISECONDS): void {
    this.#effects = this.#effects
      .filter(({ endsAt }) => endsAt > now)
      .map((effect) => endEffect(effect, milliseconds, now));
    this.#notify();
  }

  darken(order: DarknessOrder, now: number): void {
    this.#darkness = darken(this.#darkness, order, now);
    this.#notify();
  }

  lighten(milliseconds: number, now: number): void {
    if (!this.#darkness) return;
    this.#darkness = { ...this.#darkness, depth: startFade(this.#darkness.depth, 0, evenly(milliseconds, now)) };
    this.#notify();
  }

  showSpeechCard(card: SpeechCard): void {
    if (!this.#rules) return;
    this.#speechCards = [...this.#omitSpeaker(card.speaker), card];
    this.#notify();
  }

  closeSpeechCard(speaker: HolderReference): void {
    this.#speechCards = this.#omitSpeaker(speaker);
    this.#notify();
  }

  #omitSpeaker(speaker: HolderReference): readonly SpeechCard[] {
    return this.#speechCards.filter((card) => nameHolder(card.speaker) !== nameHolder(speaker));
  }

  #reset(): void {
    this.#rules = undefined;
    this.#zoomSteps = NO_FADE;
    this.#aim = undefined;
    this.#shake = NO_FADE;
    this.#effects = [];
    this.#darkness = undefined;
    this.#speechCards = [];
    this.#notify();
    this.#hasStarted = false;
  }

  #notify(): void {
    this.#hasStarted = true;
    for (const listener of this.#listeners) listener();
  }
}
