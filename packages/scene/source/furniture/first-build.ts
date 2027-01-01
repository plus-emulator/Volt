const LONGEST_WAIT_MILLISECONDS = 100;

export class FirstBuild {
  #isOpen = true;
  #startedAt: number | undefined;

  get isOpen(): boolean {
    return this.#isOpen;
  }

  restart(): void {
    this.#isOpen = true;
    this.#startedAt = undefined;
  }

  isWaiting(now: number, isComposed: boolean): boolean {
    this.#startedAt ??= now;
    this.#isOpen &&= !isComposed && now - this.#startedAt < LONGEST_WAIT_MILLISECONDS;
    return this.#isOpen;
  }
}
