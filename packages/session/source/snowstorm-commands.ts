import {
  encodeBuyMatches,
  encodeJoinLobby,
  encodeLeaveLobby,
  encodeLeaveMatch,
  encodeRequestFriendScores,
  encodeRequestGroupScores,
  encodeRequestMatchOffers,
  encodeRequestRematch,
  encodeRequestSnowstorm,
  encodeRequestTotalScores,
  encodeRequestWeeklyFriendScores,
  encodeRequestWeeklyGroupScores,
  encodeRequestWeeklyScores,
  type IncomingPacket,
} from '@volt/protocol';
import { type MatchRankingRequest, RANKING_PAGE_SIZE, type Room, type Snowstorm } from '@volt/world';
import { ContestantCommands } from './contestant-commands.ts';
import type { PacketSender } from './packet-sender.ts';

const SNOWSTORM = 0;
const DOWNWARDS = 0;
const MILLISECONDS_BETWEEN_RANKINGS = 1100;

const TOTAL_REQUESTS = {
  everyone: encodeRequestTotalScores,
  friends: encodeRequestFriendScores,
  groups: encodeRequestGroupScores,
};
const WEEKLY_REQUESTS = {
  everyone: encodeRequestWeeklyScores,
  friends: encodeRequestWeeklyFriendScores,
  groups: encodeRequestWeeklyGroupScores,
};

interface PlayedWorld {
  readonly room: Room;
  readonly snowstorm: Snowstorm;
}

interface RoomDoors {
  readonly enterRoom: (roomId: number) => void;
  readonly leaveRoom: () => void;
}

export class SnowstormCommands {
  readonly contestant: ContestantCommands;
  readonly #world: PlayedWorld;
  readonly #doors: RoomDoors;
  readonly #send: PacketSender;
  #previousRoomId = 0;
  #rankingAllowedAt = 0;
  #rankingTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(world: PlayedWorld, doors: RoomDoors, send: PacketSender) {
    this.contestant = new ContestantCommands(send);
    this.#world = world;
    this.#doors = doors;
    this.#send = send;
  }

  readonly request = (): void => {
    this.#send(encodeRequestSnowstorm());
    this.#send(encodeRequestMatchOffers());
  };

  readonly buyMatches = (offerId: number): void => this.#send(encodeBuyMatches({ offerId }));

  readonly join = (): void => this.#send(encodeJoinLobby());

  readonly requestRematch = (): void => this.#send(encodeRequestRematch());

  readonly leave = (): void => {
    const { arena, lobby } = this.#world.snowstorm;
    this.#send(lobby && !arena ? encodeLeaveLobby() : encodeLeaveMatch());
    this.#returnToRoom();
  };

  readonly requestRanking = (request: MatchRankingRequest): void => {
    clearTimeout(this.#rankingTimer);
    const delay = this.#rankingAllowedAt - performance.now();
    this.#rankingTimer = setTimeout(() => this.#sendRankingRequest(request), delay);
  };

  follow(kind: IncomingPacket['kind']): void {
    const { room, snowstorm } = this.#world;
    if (kind === 'arenaEntered') {
      if (room.visit.phase !== 'outside') this.#previousRoomId = room.visit.roomId;
      this.#doors.leaveRoom();
    }
    if (kind === 'previousRoomReturned' && snowstorm.arena) this.#returnToRoom();
  }

  #returnToRoom(): void {
    const roomId = this.#previousRoomId;
    this.#previousRoomId = 0;
    this.#world.snowstorm.leave();
    if (roomId > 0) this.#doors.enterRoom(roomId);
  }

  #sendRankingRequest({ pageNumber, scope, weeksAgo }: MatchRankingRequest): void {
    this.#rankingAllowedAt = performance.now() + MILLISECONDS_BETWEEN_RANKINGS;
    const request = {
      gameType: SNOWSTORM,
      startRank: pageNumber * RANKING_PAGE_SIZE + 1,
      direction: DOWNWARDS,
      viewSize: RANKING_PAGE_SIZE,
      pageSize: RANKING_PAGE_SIZE,
    };
    this.#send(
      weeksAgo === undefined ? TOTAL_REQUESTS[scope](request) : WEEKLY_REQUESTS[scope]({ ...request, weeksAgo }),
    );
  }
}
