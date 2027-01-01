import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export const RANKING_FACTS = ['name', 'value', 'changedAt', 'createdAt', 'level', 'valueText'] as const;

export type RankingFact = (typeof RANKING_FACTS)[number];

export const RANKING_LENGTHS = [10, 15, 20] as const;

export interface RankingPlace {
  readonly x: number;
  readonly y: number;
  readonly shift: number;
  readonly altitude: number;
}

export interface RankingColumn {
  readonly fact: RankingFact;
  readonly title: string;
  readonly width: number;
}

interface RankingChoice {
  readonly variableId: string;
  readonly name: string;
}

export interface Ranking {
  readonly id: number;
  readonly revision: number;
  readonly title: string;
  readonly description: string;
  readonly place: RankingPlace;
  readonly columns: readonly RankingColumn[];
  readonly choices: readonly RankingChoice[];
  readonly firstVariableId: string;
  readonly pageSize: number;
}

export interface RankingRow {
  readonly rank: number;
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly value: string;
  readonly createdAt: number;
  readonly changedAt: number;
  readonly level: string | undefined;
  readonly valueText: string | undefined;
}

export interface RankingPart {
  readonly rankingId: number;
  readonly revision: number;
  readonly variableId: string;
  readonly part: number;
  readonly rowCount: number;
  readonly rows: readonly RankingRow[];
}

export interface ShownRanking extends Ranking {
  readonly variableId: string;
  readonly rowCount: number | undefined;
  readonly parts: ReadonlyMap<number, readonly RankingRow[]>;
}

export const openRanking = (ranking: Ranking, variableId: string): ShownRanking => ({
  ...ranking,
  variableId,
  rowCount: undefined,
  parts: new Map(),
});

const takePart = (shown: ShownRanking, { part, rowCount, rows }: RankingPart): ShownRanking => ({
  ...shown,
  rowCount,
  parts: new Map(shown.parts).set(part, rows),
});

export class Rankings extends Subscribable {
  #shown: readonly ShownRanking[] = [];

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'cleared' && this.#shown.length > 0) this.#replace([]);
    });
  }

  get shown(): readonly ShownRanking[] {
    return this.#shown;
  }

  list(rankings: readonly Ranking[]): void {
    if (rankings.length === 0 && this.#shown.length === 0) return;
    this.#replace(
      rankings.map((ranking) => {
        const previous = this.#shown.find(({ id }) => id === ranking.id);
        if (previous?.revision === ranking.revision) return previous;
        const isStillOffered = ranking.choices.some(({ variableId }) => variableId === previous?.variableId);
        return openRanking(ranking, (isStillOffered && previous?.variableId) || ranking.firstVariableId);
      }),
    );
  }

  takePart(part: RankingPart): void {
    this.#change(part.rankingId, (shown) =>
      shown.revision === part.revision && shown.variableId === part.variableId ? takePart(shown, part) : shown,
    );
  }

  chooseVariable(id: number, variableId: string): void {
    this.#change(id, (shown) => (shown.variableId === variableId ? shown : openRanking(shown, variableId)));
  }

  #change(id: number, change: (shown: ShownRanking) => ShownRanking): void {
    this.#replace(this.#shown.map((shown) => (shown.id === id ? change(shown) : shown)));
  }

  #replace(shown: readonly ShownRanking[]): void {
    this.#shown = shown;
    this.announce();
  }
}
