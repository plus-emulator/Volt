export interface SavedFigure {
  readonly figure: string;
  readonly gender: string;
}

export class Closet {
  #ownedGarmentIds: ReadonlySet<number> = new Set();
  #savedFigures: ReadonlyMap<number, SavedFigure> | undefined;
  readonly #listeners = new Set<() => void>();

  get ownedGarmentIds(): ReadonlySet<number> {
    return this.#ownedGarmentIds;
  }

  get savedFigures(): ReadonlyMap<number, SavedFigure> | undefined {
    return this.#savedFigures;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  replaceOwnedGarments(garmentIds: Iterable<number>): void {
    this.#ownedGarmentIds = new Set(garmentIds);
    this.#announce();
  }

  replaceSavedFigures(savedFigures: Iterable<readonly [slot: number, savedFigure: SavedFigure]>): void {
    this.#savedFigures = new Map(savedFigures);
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
