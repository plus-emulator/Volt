import { Subscribable } from './subscribable.ts';

export interface Price {
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
}

export interface MysteryKeys {
  readonly boxColor: string;
  readonly keyColor: string;
}

export class Purse extends Subscribable {
  #credits = 0;
  #mysteryKeys: MysteryKeys = { boxColor: '', keyColor: '' };
  #points: ReadonlyMap<number, number> = new Map();

  get credits(): number {
    return this.#credits;
  }

  get points(): ReadonlyMap<number, number> {
    return this.#points;
  }

  get mysteryKeys(): MysteryKeys {
    return this.#mysteryKeys;
  }

  countMysteryKeys(mysteryKeys: MysteryKeys): void {
    this.#mysteryKeys = mysteryKeys;
    this.announce();
  }

  countCredits(credits: number): void {
    this.#credits = credits;
    this.announce();
  }

  countPoints(points: Iterable<readonly [pointsType: number, amount: number]>): void {
    this.#points = new Map([...this.#points, ...points]);
    this.announce();
  }

  findShortage({ credits, points, pointsType }: Price): 'credits' | 'points' | undefined {
    if (credits > this.#credits) return 'credits';
    return points > (this.#points.get(pointsType) ?? 0) ? 'points' : undefined;
  }
}
