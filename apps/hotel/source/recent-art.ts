export class RecentArt<Art> {
  readonly #mostKept: number;
  #currentArt = new Map<string, Art>();
  #previousArt = new Map<string, Art>();
  readonly #forgottenNames = new Set<string>();

  constructor(mostKept = Number.POSITIVE_INFINITY) {
    this.#mostKept = mostKept;
  }

  find(name: string, load: (forget: () => void) => Art): Art {
    const art = this.#currentArt.get(name) ?? this.#previousArt.get(name) ?? load(() => this.#forget(name));
    this.#currentArt.delete(name);
    this.#currentArt.set(name, art);
    const oldestName = this.#currentArt.keys().next().value;
    if (this.#currentArt.size > this.#mostKept && oldestName !== undefined) this.#currentArt.delete(oldestName);
    return art;
  }

  leaveRoom(): void {
    for (const name of this.#forgottenNames) this.#currentArt.delete(name);
    this.#forgottenNames.clear();
    if (this.#currentArt.size === 0) return;
    this.#previousArt = this.#currentArt;
    this.#currentArt = new Map();
  }

  #forget(name: string): void {
    this.#previousArt.delete(name);
    this.#forgottenNames.add(name);
  }
}
