import type { Avatar, Expression, Speech } from '@volt/world';
import type { ActionName } from './body-pose.ts';

const GESTURE_MILLISECONDS = 3000;
const MILLISECONDS_PER_WORD = 1000;
const MOUTH_FRAMES = 4;
const BLINK_INTERVAL = 5000;
const BLINK_MILLISECONDS = 150;
const BLINK_SPREAD = 1733;
const SIP_INTERVAL = 10_000;
const SIP_MILLISECONDS = 1000;
const HIGHEST_USABLE_ITEM = 999;
const GESTURES: readonly (ActionName | undefined)[] = [undefined, 'smile', 'rage', 'gasp', 'sulk'];
const EXPRESSION_MILLISECONDS: Readonly<Record<Expression['name'], number>> = {
  wave: 5000,
  kiss: 1400,
  laugh: 2000,
  respect: 2000,
  sixSeven: 990,
  sign: 5000,
};

export interface TimedExpression extends Expression {
  readonly startedAt: number;
}

export class AvatarMood {
  #speakingUntil = 0;
  #gesture: ActionName | undefined;
  #gestureUntil = 0;
  #expression: TimedExpression | undefined;
  #carriedItemId = 0;
  #carriedSince = 0;

  speak({ gesture, text }: Speech, now: number): void {
    this.#speakingUntil = now + text.split(' ').length * MILLISECONDS_PER_WORD;
    this.#showGesture(GESTURES[gesture], now);
  }

  gesture(name: string, now: number): void {
    this.#showGesture(
      GESTURES.find((action) => action === name),
      now,
    );
  }

  express(expression: Expression, now: number): void {
    this.#expression = { ...expression, startedAt: now };
  }

  update({ carriedItemId }: Avatar, now: number): void {
    if (carriedItemId !== this.#carriedItemId) this.#carriedSince = now;
    this.#carriedItemId = carriedItemId;
    const { expression } = this;
    const hasEnded = expression && now >= expression.startedAt + EXPRESSION_MILLISECONDS[expression.name];
    if (hasEnded) this.#expression = undefined;
  }

  isPlaying(now: number): boolean {
    return this.#expression !== undefined || now < this.#speakingUntil;
  }

  get #expressionAction(): ActionName | undefined {
    const name = this.#expression?.name;
    return name === 'sixSeven' ? undefined : name;
  }

  get expression(): TimedExpression | undefined {
    return this.#expression;
  }

  listActions({ isAsleep, posture, roomIndex }: Avatar, now: number, frameNumber: number): ReadonlySet<ActionName> {
    const hasOpenMouth = now < this.#speakingUntil && frameNumber % MOUTH_FRAMES < MOUTH_FRAMES - 1;
    const hasClosedEyes = isAsleep || this.#measureBlink(roomIndex, now) < BLINK_MILLISECONDS;
    const actions = [
      posture,
      this.#expressionAction,
      this.#chooseItemAction(now),
      hasOpenMouth ? 'speak' : undefined,
      now < this.#gestureUntil ? this.#gesture : undefined,
      hasClosedEyes ? 'closeEyes' : undefined,
    ] as const;
    return new Set(actions.filter((action) => action !== undefined));
  }

  findNextChange({ isAsleep, roomIndex }: Avatar, now: number): number {
    const blink = this.#measureBlink(roomIndex, now);
    const nextBlink = now - blink + (blink < BLINK_MILLISECONDS ? BLINK_MILLISECONDS : BLINK_INTERVAL);
    const moments = [
      this.#speakingUntil,
      this.#gestureUntil,
      this.#findNextSip(now),
      isAsleep ? Number.POSITIVE_INFINITY : nextBlink,
    ];
    return Math.min(...moments.filter((moment) => moment > now));
  }

  #showGesture(gesture: ActionName | undefined, now: number): void {
    this.#gesture = gesture;
    this.#gestureUntil = now + GESTURE_MILLISECONDS;
  }

  #chooseItemAction(now: number): ActionName | undefined {
    if (this.#carriedItemId === 0) return undefined;
    return this.#isSipping(now) ? 'useItem' : 'carryItem';
  }

  #measureBlink(roomIndex: number, now: number): number {
    return (now + roomIndex * BLINK_SPREAD) % BLINK_INTERVAL;
  }

  #isSipping(now: number): boolean {
    const elapsed = now - this.#carriedSince;
    return this.#canSip && elapsed >= SIP_INTERVAL && elapsed % SIP_INTERVAL < SIP_MILLISECONDS;
  }

  #findNextSip(now: number): number {
    if (!this.#canSip) return Number.POSITIVE_INFINITY;
    const elapsed = (now - this.#carriedSince) % SIP_INTERVAL;
    return now - elapsed + (this.#isSipping(now) ? SIP_MILLISECONDS : SIP_INTERVAL);
  }

  get #canSip(): boolean {
    return this.#carriedItemId > 0 && this.#carriedItemId <= HIGHEST_USABLE_ITEM;
  }
}
