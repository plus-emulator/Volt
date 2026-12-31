import type { ArenaPlan, ArenaRecord, TurnReport } from './snowstorm-arena.ts';
import { Subscribable } from './subscribable.ts';

export interface TeamMember {
  readonly playerId: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly team: number;
}

export interface LobbyPlayer extends TeamMember {
  readonly level: number;
  readonly totalScore: number;
  readonly scoreToNextLevel: number;
}

export interface SnowstormLobby {
  readonly arenaNumber: number;
  readonly arenaName: string;
  readonly capacity: number;
  readonly players: readonly LobbyPlayer[];
  readonly queuePosition: number | undefined;
  readonly startsAt: number | undefined;
  readonly isRematch: boolean;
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

export type MatchNews =
  | { readonly kind: 'countdown'; readonly seconds: number; readonly records: readonly ArenaRecord[] }
  | { readonly kind: 'started'; readonly seconds: number }
  | { readonly kind: 'speech'; readonly speaker: TeamMember; readonly text: string }
  | { readonly kind: 'turn'; readonly report: TurnReport }
  | {
      readonly kind: 'restored';
      readonly secondsLeft: number;
      readonly records: readonly ArenaRecord[];
      readonly report: TurnReport;
    };

export class MatchFeed extends Subscribable<[MatchNews]> {
  report(news: MatchNews): void {
    this.announce(news);
  }
}
