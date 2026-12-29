export class SoundOwner {
  readonly #stops = new Set<() => void>();
  #isSilenced = false;

  get isSilenced(): boolean {
    return this.#isSilenced;
  }

  hold(stop: () => void): () => void {
    this.#stops.add(stop);
    return () => this.#stops.delete(stop);
  }

  silence(): void {
    this.#isSilenced = true;
    for (const stop of this.#stops) stop();
  }
}
