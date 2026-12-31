import type { ShownPicture } from '@volt/world';
import { NEAREST } from './moving-value.ts';
import { countHearts } from './paint-hearts.ts';
import { findPictureColor, type ShownAmount } from './picture-color.ts';
import type { PictureMotion } from './picture-motion.ts';
import { readFilledPart } from './picture-range.ts';

interface HeartsPlan {
  readonly from: readonly number[];
  readonly aim: readonly number[];
  readonly order: readonly number[];
  readonly startedAt: number;
  readonly total: number;
  readonly each: number;
  readonly pause: number;
}

const FIRST_HEART = 200;
const LONGEST = 1400;
const SHORTEST_HEART = 100;
const OVERLAP = 1.5;

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

const fill = (count: number, length: number): readonly number[] =>
  Array.from({ length }, (_unused, position) => (position < count ? 1 : 0));

const planHearts = (shown: readonly number[], count: number, startedAt: number): HeartsPlan => {
  const length = Math.max(shown.length, count);
  const from = Array.from({ length }, (_unused, position) => shown[position] ?? 0);
  const aim = fill(count, length);
  const changes = from.map((strength, position) => Math.abs((aim[position] ?? 0) - strength));
  const changing = [...changes.keys()].filter((position) => (changes[position] ?? 0) > NEAREST);
  const change = sum(changes);
  const total = LONGEST * (1 - ((LONGEST - FIRST_HEART) / LONGEST) ** change);
  const each = Math.min(total, Math.max(SHORTEST_HEART, Math.round((total / change) * OVERLAP)));
  return {
    from,
    aim,
    order: count >= sum(shown) ? changing : changing.toReversed(),
    startedAt,
    total,
    each,
    pause: changing.length > 1 ? (total - each) / (changing.length - 1) : 0,
  };
};

const readStrengths = ({ aim, each, from, order, pause, startedAt, total }: HeartsPlan, now: number) => {
  const passed = Math.max(0, now - startedAt);
  if (order.length === 0 || passed >= total) return aim.filter((strength) => strength > 0);
  const strengths = [...aim];
  for (const [turn, position] of order.entries()) {
    const start = from[position] ?? 0;
    const part = Math.max(0, Math.min(1, (passed - turn * pause) / each));
    strengths[position] = start + ((aim[position] ?? 0) - start) * part;
  }
  return strengths.slice(0, strengths.findLastIndex((strength) => strength > NEAREST) + 1);
};

export class HeartsMotion implements PictureMotion {
  #count: number;
  #plan: HeartsPlan;
  #shown: ShownPicture;

  constructor(shown: ShownPicture, now: number) {
    this.#shown = shown;
    this.#count = countHearts(shown);
    this.#plan = planHearts(fill(this.#count, this.#count), this.#count, now);
  }

  moveTo(shown: ShownPicture, now: number): void {
    this.#shown = shown;
    this.#count = countHearts(shown);
    this.#plan = planHearts(readStrengths(this.#plan, now), this.#count, now);
  }

  isMoving(now: number): boolean {
    return this.#plan.order.length > 0 && now < this.#plan.startedAt + this.#plan.total;
  }

  update(now: number): ShownAmount {
    const strengths = readStrengths(this.#plan, now);
    const part = { level: 0, filled: readFilledPart(this.#shown) };
    const color = findPictureColor(this.#shown, part);
    return { ...part, color, hearts: { strengths, most: Math.max(this.#count, strengths.length) } };
  }
}
