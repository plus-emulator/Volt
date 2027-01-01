import { Subscribable } from './subscribable.ts';

export interface SavedFigure {
  readonly figure: string;
  readonly gender: string;
}

export class Closet extends Subscribable {
  #ownedGarmentIds: ReadonlySet<number> = new Set();
  #savedFigures: ReadonlyMap<number, SavedFigure> | undefined;
  #popularFigures: readonly SavedFigure[] = [];

  get ownedGarmentIds(): ReadonlySet<number> {
    return this.#ownedGarmentIds;
  }

  get savedFigures(): ReadonlyMap<number, SavedFigure> | undefined {
    return this.#savedFigures;
  }

  get popularFigures(): readonly SavedFigure[] {
    return this.#popularFigures;
  }

  replaceOwnedGarments(garmentIds: Iterable<number>): void {
    this.#ownedGarmentIds = new Set(garmentIds);
    this.announce();
  }

  replaceSavedFigures(savedFigures: Iterable<readonly [slot: number, savedFigure: SavedFigure]>): void {
    this.#savedFigures = new Map(savedFigures);
    this.announce();
  }

  replacePopularFigures(popularFigures: readonly SavedFigure[]): void {
    this.#popularFigures = popularFigures;
    this.announce();
  }
}
