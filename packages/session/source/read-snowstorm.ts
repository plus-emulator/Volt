import type {
  ArenaEnteredPacket,
  LobbyPlayer as LobbyPlayerPacket,
  MatchEndedPacket,
  MatchOffer as MatchOfferPacket,
  SnowstormLobby as SnowstormLobbyPacket,
} from '@volt/protocol';
import type { ArenaPlan, LobbyPlayer, MatchOffer, MatchResult, SnowstormLobby, SnowstormRefusal } from '@volt/world';

const DRAW = 2;
const MATCH_COUNTS_BY_TEXT_KEY: Readonly<Record<string, number>> = {
  GET_SNOWWAR_TOKENS: 10,
  GET_SNOWWAR_TOKENS2: 100,
  GET_SNOWWAR_TOKENS3: 300,
};
const REFUSALS_BY_NUMBER: Readonly<Record<number, SnowstormRefusal>> = { 6: 'alreadyPlaying', 8: 'noMatchesLeft' };

const MILLISECONDS_PER_SECOND = 1000;

export const findEnd = (seconds: number, now: number): number => now + seconds * MILLISECONDS_PER_SECOND;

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
  capacity,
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
  rematchEndsAt: findEnd(rematchSeconds, now),
  rematchIds: new Set(),
  canRematch: true,
});
