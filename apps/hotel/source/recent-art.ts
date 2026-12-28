export class RecentArt<Art> {
  readonly #load: (name: string) => Art;
  #currentArt = new Map<string, Art>();
  #previousArt = new Map<string, Art>();

  constructor(load: (name: string) => Art) {
    this.#load = load;
  }

  find(name: string): Art {
    const art = this.#currentArt.get(name) ?? this.#previousArt.get(name) ?? this.#load(name);
    this.#currentArt.set(name, art);
    return art;
  }

  leaveRoom(): void {
    if (this.#currentArt.size === 0) return;
    this.#previousArt = this.#currentArt;
    this.#currentArt = new Map();
  }
}
