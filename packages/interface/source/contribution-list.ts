export interface Contribution {
  readonly id: string;
  readonly order?: number;
}

type Comparison = (first: Contribution, second: Contribution) => number;

const compareContributions: Comparison = (first, second) =>
  (first.order ?? 0) - (second.order ?? 0) || first.id.localeCompare(second.id);

export const keepAddedOrder: Comparison = () => 0;

export class ContributionList<Entry extends Contribution> {
  #entries: readonly Entry[] = [];
  readonly #listeners = new Set<() => void>();
  readonly #compare: Comparison;

  constructor(compare = compareContributions) {
    this.#compare = compare;
  }

  get entries(): readonly Entry[] {
    return this.#entries;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  add(entry: Entry): () => void {
    this.#replace([...this.#entries, entry].toSorted(this.#compare));
    return () => this.#replace(this.#entries.filter((known) => known !== entry));
  }

  #replace(entries: readonly Entry[]): void {
    this.#entries = entries;
    for (const listener of this.#listeners) listener();
  }
}
