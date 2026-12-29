const WINDOW_MILLISECONDS = 2000;
const MOST_BUSY_MILLISECONDS = 1000;

export class BusyMeter {
  readonly #onOverrun: (busyMilliseconds: number) => void;
  #windowStart = 0;
  #busyMilliseconds = 0;
  #isMeasuring = false;

  constructor(onOverrun: (busyMilliseconds: number) => void) {
    this.#onOverrun = onOverrun;
  }

  measure<Outcome>(work: () => Outcome): Outcome {
    if (this.#isMeasuring) return work();
    const startedAt = performance.now();
    this.#isMeasuring = true;
    try {
      return work();
    } finally {
      this.#isMeasuring = false;
      this.#count(startedAt, performance.now());
    }
  }

  #count(startedAt: number, endedAt: number): void {
    if (startedAt - this.#windowStart > WINDOW_MILLISECONDS) {
      this.#windowStart = startedAt;
      this.#busyMilliseconds = 0;
    }
    this.#busyMilliseconds += endedAt - startedAt;
    if (this.#busyMilliseconds < MOST_BUSY_MILLISECONDS) return;
    this.#onOverrun(this.#busyMilliseconds);
    this.#busyMilliseconds = 0;
  }
}
