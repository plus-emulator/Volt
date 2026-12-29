import type { Price } from './purse.ts';

export type HabbiconState = 'missing' | 'claimable' | 'owned' | 'favourite' | 'locked' | 'onlyInSet';

export interface Habbicon {
  readonly id: number;
  readonly state: HabbiconState;
  readonly price: Price;
}

export interface HabbiconSet {
  readonly id: number;
  readonly code: string;
  readonly price: Price;
  readonly habbicons: readonly Habbicon[];
  readonly reward: Habbicon | undefined;
}

export const isOwnedHabbicon = ({ state }: Habbicon): boolean => state === 'owned' || state === 'favourite';

export const listHabbicons = ({ habbicons, reward }: HabbiconSet): readonly Habbicon[] =>
  reward ? [...habbicons, reward] : habbicons;

export class Habbicons {
  #sets: readonly HabbiconSet[] | undefined;
  #recentIds: readonly number[] = [];
  readonly #listeners = new Set<() => void>();

  get sets(): readonly HabbiconSet[] | undefined {
    return this.#sets;
  }

  get recentIds(): readonly number[] {
    return this.#recentIds;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  listSets(sets: readonly HabbiconSet[]): void {
    this.#sets = sets;
    this.#announce();
  }

  update(statesById: ReadonlyMap<number, HabbiconState>, recentIds: readonly number[]): void {
    const change = (habbicon: Habbicon): Habbicon => ({
      ...habbicon,
      state: statesById.get(habbicon.id) ?? habbicon.state,
    });
    this.#recentIds = recentIds;
    this.#sets = this.#sets?.map((set) => ({
      ...set,
      habbicons: set.habbicons.map(change),
      reward: set.reward && change(set.reward),
    }));
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
