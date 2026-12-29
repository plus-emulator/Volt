export class Subscribable<Change extends readonly unknown[] = []> {
  readonly #listeners = new Set<(...change: Change) => void>();

  subscribe(listener: (...change: Change) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  protected announce(...change: Change): void {
    for (const listener of this.#listeners) listener(...change);
  }
}
