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
} from '@volt/protocol/panel-packets.ts';
import { type MatchRankingRequest, RANKING_PAGE_SIZE, type Room, type Snowstorm } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const SNOWSTORM = 0;
const DOWNWARDS = 0;
const AROUND_OWN_PLACE = -1;
const MAXIMUM_LISTED_CONTESTANTS = 50;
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

export interface RoomDoors {
  readonly enterRoom: (roomId: number) => void;
  readonly leaveRoom: () => void;
}

export class SnowstormCommands {
  static readonly follow = createPanelApplier<SnowstormCommands>({
    arenaEntered: (snowstorm) => snowstorm.#leaveRoom(),
    previousRoomReturned: (snowstorm) => {
      if (snowstorm.#world.snowstorm.arena) snowstorm.#returnToRoom();
    },
  });
  readonly #world: PlayedWorld;
  readonly #doors: RoomDoors;
  readonly #send: PacketSender;
  #previousRoomId = 0;
  #rankingAllowedAt = 0;
  #rankingTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(world: PlayedWorld, doors: RoomDoors, send: PacketSender) {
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

  #leaveRoom(): void {
    const { phase, roomId } = this.#world.room.visit;
    if (phase !== 'outside') this.#previousRoomId = roomId;
    this.#doors.leaveRoom();
  }

  #returnToRoom(): void {
    const roomId = this.#previousRoomId;
    this.#previousRoomId = 0;
    this.#world.snowstorm.leave();
    if (roomId > 0) this.#doors.enterRoom(roomId);
  }

  #sendRankingRequest({ scope, startRank, weeksAgo }: MatchRankingRequest): void {
    this.#rankingAllowedAt = performance.now() + MILLISECONDS_BETWEEN_RANKINGS;
    const request = {
      gameType: SNOWSTORM,
      startRank: startRank ?? AROUND_OWN_PLACE,
      direction: DOWNWARDS,
      viewSize: RANKING_PAGE_SIZE,
      pageSize: MAXIMUM_LISTED_CONTESTANTS,
    };
    this.#send(
      weeksAgo === undefined ? TOTAL_REQUESTS[scope](request) : WEEKLY_REQUESTS[scope]({ ...request, weeksAgo }),
    );
  }
}
