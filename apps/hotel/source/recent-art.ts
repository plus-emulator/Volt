export class RecentArt<Art> {
  readonly #mostKept: number;
  #currentArt = new Map<string, Art>();
  #previousArt = new Map<string, Art>();

  constructor(mostKept = Number.POSITIVE_INFINITY) {
    this.#mostKept = mostKept;
  }

  find(name: string, load: () => Art): Art {
    const art = this.#currentArt.get(name) ?? this.#previousArt.get(name) ?? load();
    this.#currentArt.delete(name);
    this.#currentArt.set(name, art);
    const oldestName = this.#currentArt.keys().next().value;
    if (this.#currentArt.size > this.#mostKept && oldestName !== undefined) this.#currentArt.delete(oldestName);
    return art;
  }

  leaveRoom(): void {
    if (this.#currentArt.size === 0) return;
    this.#previousArt = this.#currentArt;
    this.#currentArt = new Map();
  }
}
