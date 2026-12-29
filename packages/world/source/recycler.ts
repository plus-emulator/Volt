import type { OwnedFurniture } from './inventory.ts';

export type RecyclerStatus = 'open' | 'closed' | 'resting';

export interface RecyclerPrize {
  readonly kind: OwnedFurniture['kind'] | 'chatStyle';
  readonly typeId: number;
}

export interface PrizeLevel {
  readonly level: number;
  readonly odds: number;
  readonly prizes: readonly RecyclerPrize[];
}

type RecyclerChange =
  { readonly kind: 'described' | 'prizesListed' } | { readonly kind: 'finished'; readonly isAccepted: boolean };

export class Recycler {
  #status: RecyclerStatus | undefined;
  #secondsToRest = 0;
  #prizeLevels: readonly PrizeLevel[] | undefined;
  readonly #listeners = new Set<(change: RecyclerChange) => void>();

  get status(): RecyclerStatus | undefined {
    return this.#status;
  }

  get secondsToRest(): number {
    return this.#secondsToRest;
  }

  get prizeLevels(): readonly PrizeLevel[] | undefined {
    return this.#prizeLevels;
  }

  subscribe(listener: (change: RecyclerChange) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  describe(status: RecyclerStatus, secondsToRest: number): void {
    this.#status = status;
    this.#secondsToRest = secondsToRest;
    this.#announce({ kind: 'described' });
  }

  listPrizes(prizeLevels: readonly PrizeLevel[]): void {
    this.#prizeLevels = prizeLevels;
    this.#announce({ kind: 'prizesListed' });
  }

  finish(isAccepted: boolean): void {
    this.#announce({ kind: 'finished', isAccepted });
  }

  #announce(change: RecyclerChange): void {
    for (const listener of this.#listeners) listener(change);
  }
}
