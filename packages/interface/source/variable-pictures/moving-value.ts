export interface Motion {
  readonly gain: number;
  readonly brake: number;
  readonly fastest: number;
}

const LONGEST_STEP = 8;
export const NEAREST = 1e-4;

export class MovingValue {
  readonly #motion: Motion;
  #movedAt: number;
  #speed = 0;
  #target: number;
  #value: number;

  constructor(motion: Motion, value: number, now: number) {
    this.#motion = motion;
    this.#value = value;
    this.#target = value;
    this.#movedAt = now;
  }

  get value(): number {
    return this.#value;
  }

  get isMoving(): boolean {
    return this.#value !== this.#target;
  }

  moveTo(target: number, now: number): void {
    this.update(now);
    this.#target = target;
  }

  update(now: number): void {
    let left = Math.max(0, now - this.#movedAt);
    this.#movedAt = now;
    while (left > 0 && this.isMoving) {
      const milliseconds = Math.min(left, LONGEST_STEP);
      this.#step(milliseconds);
      left -= milliseconds;
    }
  }

  #findPush(distance: number): number {
    const { brake, fastest, gain } = this.#motion;
    if (this.#speed ** 2 / (2 * brake) >= distance) return -brake;
    return this.#speed >= fastest ? 0 : gain;
  }

  #step(milliseconds: number): void {
    const distance = Math.abs(this.#target - this.#value);
    const push = this.#findPush(distance);
    const moved = this.#speed * milliseconds + (push * milliseconds ** 2) / 2;
    if (distance - moved <= NEAREST) {
      this.#value = this.#target;
      this.#speed = 0;
      return;
    }
    this.#value += moved * Math.sign(this.#target - this.#value);
    this.#speed = Math.max(0, Math.min(this.#motion.fastest, this.#speed + push * milliseconds));
  }
}
