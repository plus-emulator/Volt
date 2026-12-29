import type { ArenaState } from '@volt/snowstorm';

export const SUBTURN_MILLISECONDS = 50;
const STATES_PER_TURN = 3;
const MOST_WAITING_STATES = 2 * STATES_PER_TURN;

export class ArenaPlayback {
  readonly #show: (state: ArenaState, startedAt: number) => void;
  readonly #waiting: ArenaState[] = [];
  #nextAt = 0;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(show: (state: ArenaState, startedAt: number) => void) {
    this.#show = show;
  }

  add(states: readonly ArenaState[]): void {
    this.#waiting.push(...states);
    if (this.#timer !== undefined) return;
    this.#nextAt = Math.max(performance.now() - SUBTURN_MILLISECONDS, this.#nextAt);
    this.#run();
  }

  restart(state: ArenaState): void {
    this.stop();
    this.#waiting.length = 0;
    this.add([state]);
  }

  stop(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  #run(): void {
    this.#timer = undefined;
    const now = performance.now();
    if (this.#waiting.length > MOST_WAITING_STATES) this.#skipAhead(now);
    while (this.#nextAt <= now) {
      const state = this.#waiting.shift();
      if (!state) return;
      this.#show(state, this.#nextAt);
      this.#nextAt += SUBTURN_MILLISECONDS;
    }
    this.#timer = setTimeout(() => this.#run(), this.#nextAt - now);
  }

  #skipAhead(now: number): void {
    const skippedCount = this.#waiting.length - STATES_PER_TURN;
    for (const state of this.#waiting.splice(0, skippedCount)) this.#show(state, now - SUBTURN_MILLISECONDS);
    this.#nextAt = now;
  }
}
