import type { MatchRankingRequest, Snowstorm } from '@volt/world';
import type { Accessor } from 'solid-js';

export type LobStyle = 'quick' | 'shortLob' | 'longLob';

export interface OwnContestant {
  readonly team: number;
  readonly hitPoints: number;
  readonly snowballCount: number;
  readonly score: number;
  readonly isMaking: boolean;
}

export interface MatchStatus {
  readonly own: OwnContestant | undefined;
  readonly teamScores: readonly number[];
  readonly startsAt: number | undefined;
  readonly endsAt: number | undefined;
}

export interface Arena {
  readonly status: Accessor<MatchStatus>;
  readonly chosenLob: Accessor<LobStyle | undefined>;
  readonly chooseLob: (style: LobStyle | undefined) => void;
  readonly holdSnowball: (isHeld: boolean) => void;
  readonly close: () => void;
}

interface SnowstormCommands {
  readonly request: () => void;
  readonly buyMatches: (offerId: number) => void;
  readonly join: () => void;
  readonly leave: () => void;
  readonly requestRematch: () => void;
  readonly requestRanking: (request: MatchRankingRequest) => void;
}

export interface SnowstormControls {
  readonly snowstorm: Snowstorm;
  readonly dressForTeam: (figure: string, team: number) => string;
  readonly commands: SnowstormCommands;
  readonly say: (text: string) => void;
  readonly openArena: (container: Element) => Promise<Arena>;
}
