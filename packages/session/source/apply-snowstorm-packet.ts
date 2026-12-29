import type { Snowstorm } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readMatchRanking, readWeeklyRanking } from './read-match-ranking.ts';
import {
  readArenaPlan,
  readLobby,
  readLobbyPlayer,
  readMatchOffer,
  readMatchResult,
  readRefusal,
} from './read-snowstorm.ts';

const AVAILABLE = 0;

const SNOWSTORM_PACKET_APPLIERS: PacketAppliers<Snowstorm> = {
  snowstormDescribed: (snowstorm, { blockedSeconds, matchesLeft, status }, now) =>
    snowstorm.learn({ isAvailable: status === AVAILABLE, blockedUntil: addSeconds(now, blockedSeconds), matchesLeft }),
  matchesCounted: (snowstorm, { matchesLeft }) => snowstorm.learn({ matchesLeft, refusal: undefined }),
  matchOffersListed: (snowstorm, { offers }) => snowstorm.learn({ offers: offers.map(readMatchOffer) }),
  joiningRefused: (snowstorm, { reason }) => snowstorm.learn({ refusal: readRefusal(reason) }),
  startingFailed: (snowstorm) => snowstorm.learn({ refusal: 'failed' }),
  joiningBlocked: (snowstorm, { seconds }, now) => snowstorm.learn({ blockedUntil: addSeconds(now, seconds) }),
  lobbyOpened: (snowstorm, { lobby }) => snowstorm.openLobby(readLobby(lobby)),
  lobbyJoined: (snowstorm, { lobby }) => snowstorm.openLobby(readLobby(lobby)),
  matchPrepared: (snowstorm, { lobby }) => snowstorm.openLobby(readLobby(lobby)),
  lobbyPlayerJoined: (snowstorm, { player }) => snowstorm.addPlayer(readLobbyPlayer(player)),
  lobbyPlayerLeft: (snowstorm, { playerId }) => snowstorm.removePlayer(playerId),
  arenaQueued: (snowstorm, { position }) => snowstorm.changeLobby({ queuePosition: position }),
  lobbyCountdownStarted: (snowstorm, { seconds }, now) =>
    snowstorm.changeLobby({ startsAt: addSeconds(now, seconds), queuePosition: undefined }),
  lobbyCountdownStopped: (snowstorm) => snowstorm.changeLobby({ startsAt: undefined, queuePosition: undefined }),
  arenaEntered: (snowstorm, packet) => snowstorm.enterArena(readArenaPlan(packet), packet.players),
  arenaLoadingCounted: (snowstorm, { readyPlayerIds }) =>
    snowstorm.changeArena({ readyPlayerIds: new Set(readyPlayerIds) }),
  matchCountdownStarted: (snowstorm, { objects, seconds }) => {
    snowstorm.changeArena({ isLoading: false });
    snowstorm.feed.report({ kind: 'countdown', seconds, records: objects });
  },
  matchStarted: (snowstorm, { seconds }) => snowstorm.feed.report({ kind: 'started', seconds }),
  turnReported: (snowstorm, { report }) => snowstorm.feed.report({ kind: 'turn', report }),
  arenaRestored: (snowstorm, { objects, report, secondsLeft }) =>
    snowstorm.feed.report({ kind: 'restored', secondsLeft, records: objects, report }),
  arenaSpeechHeard: (snowstorm, { playerId, text }) => snowstorm.hear(playerId, text),
  matchEnded: (snowstorm, packet, now) => snowstorm.finishMatch(readMatchResult(packet, now)),
  rematchAccepted: (snowstorm, { playerId }) => snowstorm.acceptRematch(playerId),
  previousRoomReturned: (snowstorm) => snowstorm.closeRematch(),
  totalScoresListed: (snowstorm, scores) => snowstorm.learn({ ranking: readMatchRanking('everyone', scores) }),
  friendScoresListed: (snowstorm, scores) => snowstorm.learn({ ranking: readMatchRanking('friends', scores) }),
  groupScoresListed: (snowstorm, scores) => snowstorm.learn({ ranking: readMatchRanking('groups', scores) }),
  weeklyScoresListed: (snowstorm, scores) => snowstorm.learn({ ranking: readWeeklyRanking('everyone', scores) }),
  weeklyFriendScoresListed: (snowstorm, scores) => snowstorm.learn({ ranking: readWeeklyRanking('friends', scores) }),
  weeklyGroupScoresListed: (snowstorm, scores) => snowstorm.learn({ ranking: readWeeklyRanking('groups', scores) }),
};

export const applySnowstormPacket = <Kind extends keyof PacketByKind>(
  snowstorm: Snowstorm,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => SNOWSTORM_PACKET_APPLIERS[kind]?.(snowstorm, packet, performance.now());
