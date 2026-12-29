import type { ArenaPlan, ArenaRecord, TurnReport } from './snowstorm-arena.ts';

export interface TeamMember {
  readonly playerId: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly team: number;
}

export interface LobbyPlayer extends TeamMember {
  readonly level: number;
}

export interface SnowstormLobby {
  readonly arenaNumber: number;
  readonly arenaName: string;
  readonly capacity: number;
  readonly players: readonly LobbyPlayer[];
  readonly queuePosition: number | undefined;
  readonly startsAt: number | undefined;
}

export interface OpenArena {
  readonly name: string;
  readonly plan: ArenaPlan;
  readonly players: readonly TeamMember[];
  readonly readyPlayerIds: ReadonlySet<number>;
  readonly isLoading: boolean;
}

export interface ContestantResult extends TeamMember {
  readonly score: number;
  readonly hits: number;
  readonly knockouts: number;
}

export interface MatchResult {
  readonly winningTeam: number | undefined;
  readonly teamScores: readonly number[];
  readonly contestants: readonly ContestantResult[];
  readonly mostKnockoutsId: number;
  readonly mostHitsId: number;
  readonly rematchEndsAt: number;
  readonly rematchIds: ReadonlySet<number>;
  readonly canRematch: boolean;
}

export interface ArenaSpeech {
  readonly speaker: TeamMember;
  readonly text: string;
}

export type MatchNews =
  | { readonly kind: 'countdown'; readonly seconds: number; readonly records: readonly ArenaRecord[] }
  | { readonly kind: 'started'; readonly seconds: number }
  | { readonly kind: 'turn'; readonly report: TurnReport }
  | {
      readonly kind: 'restored';
      readonly secondsLeft: number;
      readonly records: readonly ArenaRecord[];
      readonly report: TurnReport;
    };

export class MatchFeed {
  readonly #listeners = new Set<(news: MatchNews) => void>();

  subscribe(listener: (news: MatchNews) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  report(news: MatchNews): void {
    for (const listener of this.#listeners) listener(news);
  }
}
