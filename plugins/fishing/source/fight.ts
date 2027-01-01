import type { FightView } from './generated/messages.ts';

type FightEnding = 'caught' | 'escaped';

interface Swim {
  readonly goal: number;
  readonly pace: number;
  readonly milliseconds: number;
}

const HARDEST = 10;
const MIDDLE = 0.5;
const SHORE = 0.05;
const LONGEST_STEP = 50;
const FISH_EASE = 160;
const LIGHT_EASE = 90;
const STEERING = 3;
const RELAXING = 1.6;
const SLIPPING = 5;

const clamp = (value: number, lowest: number, highest: number): number => Math.max(lowest, Math.min(highest, value));
const pickBetween = (lowest: number, highest: number): number => lowest + Math.random() * (highest - lowest);

export class Fight {
  readonly view: FightView;
  readonly #hardness: number;
  #swim: Swim = { goal: MIDDLE, pace: 1, milliseconds: 600 };
  #speed = 0;
  #aim = MIDDLE;
  #fish = MIDDLE;
  #light = MIDDLE;
  #reel = 0;
  #strain = 0;

  constructor(view: FightView) {
    this.view = view;
    this.#hardness = view.difficulty / HARDEST;
  }

  get fish(): number {
    return this.#fish;
  }

  get light(): number {
    return this.#light;
  }

  get reel(): number {
    return this.#reel;
  }

  get strain(): number {
    return this.#strain;
  }

  get isLit(): boolean {
    return Math.abs(this.#fish - this.#light) <= this.view.zone / 2;
  }

  get isFacingLeft(): boolean {
    return this.#speed < 0;
  }

  get isDashing(): boolean {
    return this.#swim.pace > 1;
  }

  aim(place: number): void {
    this.#aim = clamp(place, 0, 1);
  }

  nudge(distance: number): void {
    this.aim(this.#aim + distance);
  }

  advance(elapsed: number): FightEnding | undefined {
    const milliseconds = Math.min(elapsed, LONGEST_STEP);
    this.#moveFish(milliseconds);
    this.#moveLight(milliseconds);
    const { escapeMs, fillMs } = this.view;
    const reeled = this.isLit ? milliseconds / fillMs : -milliseconds / (fillMs * SLIPPING);
    const strained = this.isLit ? -milliseconds / (escapeMs * RELAXING) : milliseconds / escapeMs;
    this.#reel = clamp(this.#reel + reeled, 0, 1);
    this.#strain = clamp(this.#strain + strained, 0, 1);
    if (this.#reel === 1) return 'caught';
    return this.#strain === 1 ? 'escaped' : undefined;
  }

  #moveFish(milliseconds: number): void {
    const { goal, milliseconds: timeLeft, pace } = this.#swim;
    this.#swim = timeLeft > milliseconds ? { goal, pace, milliseconds: timeLeft - milliseconds } : this.#chooseSwim();
    const topSpeed = pace * (0.12 + this.#hardness * 0.2);
    const wantedSpeed = clamp((goal - this.#fish) * STEERING, -topSpeed, topSpeed);
    this.#speed += (wantedSpeed - this.#speed) * Math.min(1, milliseconds / FISH_EASE);
    this.#fish = clamp(this.#fish + (this.#speed * milliseconds) / 1000, SHORE, 1 - SHORE);
  }

  #moveLight(milliseconds: number): void {
    const halfZone = this.view.zone / 2;
    const light = this.#light + (this.#aim - this.#light) * Math.min(1, milliseconds / LIGHT_EASE);
    this.#light = clamp(light, halfZone, 1 - halfZone);
  }

  #chooseSwim(): Swim {
    const chance = Math.random();
    if (chance < 0.1 + this.#hardness * 0.2) {
      const goal = this.#fish < MIDDLE ? pickBetween(0.6, 1 - SHORE) : pickBetween(SHORE, 0.4);
      return { goal, pace: 2.6, milliseconds: pickBetween(400, 700) };
    }
    if (chance > 0.8 + this.#hardness * 0.15) {
      return { goal: this.#fish, pace: 1, milliseconds: pickBetween(500, 1200) };
    }
    const reach = pickBetween(0.2, 0.5 + this.#hardness * 0.25) * (Math.random() < MIDDLE ? -1 : 1);
    return {
      goal: clamp(this.#fish + reach, SHORE, 1 - SHORE),
      pace: 1,
      milliseconds: pickBetween(700, 2200 - this.#hardness * 700),
    };
  }
}
