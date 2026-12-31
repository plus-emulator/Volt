import type { MatchRankingRequest, Player, Snowstorm } from '@volt/world';
import type { Accessor } from 'solid-js';
import type { CatalogueControls } from './catalogue-controls.ts';
import type { FriendsControls } from './friends-controls.ts';
import type { GroupControls } from './group-controls.ts';
import type { ProfileControls } from './profile-controls.ts';
import type { RoomView } from './room-view.ts';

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

export interface PointedContestant {
  readonly playerId: number;
  readonly name: string;
  readonly team: number;
}

export interface Arena {
  readonly status: Accessor<MatchStatus>;
  readonly pointed: Accessor<PointedContestant | undefined>;
  readonly chosenLob: Accessor<LobStyle | undefined>;
  readonly chooseLob: (style: LobStyle | undefined) => void;
  readonly followContestant: RoomView['followAvatar'];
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
  readonly player: Player;
  readonly shop: Pick<CatalogueControls, 'catalogue' | 'links' | 'locateImage' | 'purse'>;
  readonly friends: Pick<FriendsControls, 'friends' | 'requestFriendship'>;
  readonly groups: GroupControls;
  readonly profile: ProfileControls;
  readonly dressForTeam: (figure: string, team: number) => string;
  readonly commands: SnowstormCommands;
  readonly say: (text: string) => void;
  readonly openArena: (container: Element) => Promise<Arena>;
}
