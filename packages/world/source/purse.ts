export interface Price {
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
}

export class Purse {
  #credits = 0;
  #points: ReadonlyMap<number, number> = new Map();
  readonly #listeners = new Set<() => void>();

  get credits(): number {
    return this.#credits;
  }

  get points(): ReadonlyMap<number, number> {
    return this.#points;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  countCredits(credits: number): void {
    this.#credits = credits;
    this.#announce();
  }

  countPoints(points: Iterable<readonly [pointsType: number, amount: number]>): void {
    this.#points = new Map([...this.#points, ...points]);
    this.#announce();
  }

  findShortage({ credits, points, pointsType }: Price): 'credits' | 'points' | undefined {
    if (credits > this.#credits) return 'credits';
    return points > (this.#points.get(pointsType) ?? 0) ? 'points' : undefined;
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
