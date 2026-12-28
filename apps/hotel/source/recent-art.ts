export class RecentArt<Art> {
  #currentArt = new Map<string, Art>();
  #previousArt = new Map<string, Art>();

  find(name: string, load: () => Art): Art {
    const art = this.#currentArt.get(name) ?? this.#previousArt.get(name) ?? load();
    this.#currentArt.set(name, art);
    return art;
  }

  leaveRoom(): void {
    if (this.#currentArt.size === 0) return;
    this.#previousArt = this.#currentArt;
    this.#currentArt = new Map();
  }
}
