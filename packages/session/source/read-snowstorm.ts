import type {
  ArenaEnteredPacket,
  LobbyPlayer as LobbyPlayerPacket,
  MatchEndedPacket,
  MatchOffer as MatchOfferPacket,
  SnowstormLobby as SnowstormLobbyPacket,
} from '@volt/protocol';
import type { ArenaPlan, LobbyPlayer, MatchOffer, MatchResult, SnowstormLobby, SnowstormRefusal } from '@volt/world';
import { addSeconds } from './add-seconds.ts';

const DRAW = 2;
const LOBBY_PLACE_COUNT = 10;
const MATCH_COUNTS_BY_TEXT_KEY: Readonly<Record<string, number>> = {
  GET_SNOWWAR_TOKENS: 10,
  GET_SNOWWAR_TOKENS2: 100,
  GET_SNOWWAR_TOKENS3: 300,
};
const REFUSALS_BY_NUMBER: Readonly<Record<number, SnowstormRefusal>> = { 6: 'alreadyPlaying', 8: 'noMatchesLeft' };

export const readRefusal = (reason: number): SnowstormRefusal => REFUSALS_BY_NUMBER[reason] ?? 'failed';

export const readLobbyPlayer = ({ figure, gender, level, name, playerId, team }: LobbyPlayerPacket): LobbyPlayer => ({
  figure,
  gender,
  level,
  name,
  playerId,
  team,
});

export const readLobby = ({
  arenaName,
  arenaNumber,
  capacity,
  players,
}: SnowstormLobbyPacket): Omit<SnowstormLobby, 'queuePosition' | 'startsAt'> => ({
  arenaName,
  arenaNumber,
  capacity: Math.min(Math.max(capacity, 0), LOBBY_PLACE_COUNT),
  players: players.map(readLobbyPlayer),
});

export const readArenaPlan = ({ arenaNumber, furniture, heightmap, length, width }: ArenaEnteredPacket): ArenaPlan => ({
  arenaNumber,
  heightmap,
  length,
  width,
  furniture: furniture.map(({ state, ...piece }) => ({ ...piece, properties: state.properties })),
});

export const readMatchOffer = ({ textKey, ...offer }: MatchOfferPacket): MatchOffer => ({
  ...offer,
  matchCount: MATCH_COUNTS_BY_TEXT_KEY[textKey],
});

export const readMatchResult = (
  { mostHitsId, mostKnockoutsId, outcome, rematchSeconds, teams, winningTeam }: MatchEndedPacket,
  now: number,
): MatchResult => ({
  mostHitsId,
  mostKnockoutsId,
  winningTeam: outcome === DRAW ? undefined : winningTeam,
  teamScores: teams.map(({ score }) => score),
  contestants: teams.flatMap(({ players, team }) =>
    players.map(({ figure, gender, hits, knockouts, name, playerId, score }) => ({
      figure,
      gender,
      hits,
      knockouts,
      name,
      playerId,
      score,
      team,
    })),
  ),
  rematchEndsAt: addSeconds(now, rematchSeconds),
  rematchIds: new Set(),
  canRematch: true,
});
