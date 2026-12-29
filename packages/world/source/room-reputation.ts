export class RoomReputation {
  #rating = 0;
  #canRate = false;
  #isStaffPick = false;
  readonly #listeners = new Set<() => void>();

  get rating(): number {
    return this.#rating;
  }

  get canRate(): boolean {
    return this.#canRate;
  }

  get isStaffPick(): boolean {
    return this.#isStaffPick;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  rate(rating: number, canRate: boolean): void {
    this.#rating = rating;
    this.#canRate = canRate;
    this.#announce();
  }

  markStaffPick(isStaffPick: boolean): void {
    this.#isStaffPick = isStaffPick;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
