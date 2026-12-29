const FRAME_LEAD_MILLISECONDS = 8;

export class DrawSchedule {
  readonly #draw: (now: number) => number;
  #isStopped = false;
  #requestedFrame: number | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(draw: (now: number) => number) {
    this.#draw = draw;
  }

  readonly request = (): void => {
    clearTimeout(this.#timer);
    if (this.#isStopped || this.#requestedFrame !== undefined) return;
    this.#requestedFrame = requestAnimationFrame(() => this.#run());
  };

  stop(): void {
    this.#isStopped = true;
    clearTimeout(this.#timer);
    if (this.#requestedFrame !== undefined) cancelAnimationFrame(this.#requestedFrame);
  }

  #run(): void {
    this.#requestedFrame = undefined;
    const now = performance.now();
    const nextDrawAt = this.#draw(now);
    const delay = nextDrawAt - performance.now() - FRAME_LEAD_MILLISECONDS;
    if (delay <= 0) this.request();
    else if (Number.isFinite(delay)) this.#timer = setTimeout(this.request, delay);
  }
}
