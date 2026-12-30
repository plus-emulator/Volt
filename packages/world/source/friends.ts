import { Subscribable } from './subscribable.ts';

export const RELATIONSHIPS = ['none', 'heart', 'smile', 'skull'] as const;

export type Relationship = (typeof RELATIONSHIPS)[number];

export interface Friend {
  readonly id: number;
  readonly name: string;
  readonly figure: string;
  readonly motto: string;
  readonly isOnline: boolean;
  readonly categoryId: number;
  readonly relationship: Relationship;
}

export interface FriendCategory {
  readonly id: number;
  readonly name: string;
}

export interface FriendRequest {
  readonly playerId: number;
  readonly name: string;
  readonly figure: string;
}

export interface FoundPlayer {
  readonly id: number;
  readonly name: string;
  readonly figure: string;
  readonly motto: string;
  readonly isOnline: boolean;
}

export interface FriendNews {
  readonly kind: 'eventStarted' | 'achieved' | 'questFinished';
  readonly subject: string;
}

export type FriendRefusal =
  | 'listFull'
  | 'blockedByThem'
  | 'blockedByYou'
  | 'rejected'
  | 'notFriend'
  | 'offline'
  | 'outsideRooms'
  | 'followingForbidden'
  | 'sameRoom'
  | 'nobodyAround';

export class Friends extends Subscribable {
  #friendsById: ReadonlyMap<number, Friend> = new Map();
  #categories: readonly FriendCategory[] = [];
  #requests: readonly FriendRequest[] = [];
  #foundPlayers: readonly FoundPlayer[] = [];
  #newsByFriend: ReadonlyMap<number, readonly FriendNews[]> = new Map();
  #askedNames: ReadonlySet<string> = new Set();
  #arrivalCount = 0;
  #limit = Number.POSITIVE_INFINITY;

  get friendsById(): ReadonlyMap<number, Friend> {
    return this.#friendsById;
  }

  get categories(): readonly FriendCategory[] {
    return this.#categories;
  }

  get requests(): readonly FriendRequest[] {
    return this.#requests;
  }

  get foundPlayers(): readonly FoundPlayer[] {
    return this.#foundPlayers;
  }

  get newsByFriend(): ReadonlyMap<number, readonly FriendNews[]> {
    return this.#newsByFriend;
  }

  get askedNames(): ReadonlySet<string> {
    return this.#askedNames;
  }

  get arrivalCount(): number {
    return this.#arrivalCount;
  }

  get isFull(): boolean {
    return this.#friendsById.size >= this.#limit;
  }

  limit(limit: number): void {
    this.#limit = limit;
  }

  listCategories(categories: readonly FriendCategory[]): void {
    this.#categories = categories;
    this.announce();
  }

  describe(friends: readonly Friend[]): void {
    const friendsById = new Map(this.#friendsById);
    for (const friend of friends) friendsById.set(friend.id, friend);
    this.#friendsById = friendsById;
    this.announce();
    for (const { id } of friends) this.forgetRequest(id);
  }

  countArrival(): void {
    this.#arrivalCount += 1;
    this.announce();
  }

  remove(friendId: number): void {
    const remaining = new Map(this.#friendsById);
    remaining.delete(friendId);
    this.#friendsById = remaining;
    this.announce();
  }

  listRequests(requests: readonly FriendRequest[]): void {
    this.#requests = requests;
    this.announce();
  }

  addRequest(request: FriendRequest): void {
    this.listRequests([...this.#requests.filter(({ playerId }) => playerId !== request.playerId), request]);
  }

  forgetRequest(playerId: number): void {
    const remaining = this.#requests.filter((request) => request.playerId !== playerId);
    if (remaining.length < this.#requests.length) this.listRequests(remaining);
  }

  findPlayers(players: readonly FoundPlayer[]): void {
    this.#foundPlayers = players;
    this.announce();
  }

  receiveNews(friendId: number, news: FriendNews): void {
    const olderNews = this.#newsByFriend.get(friendId) ?? [];
    this.#newsByFriend = new Map(this.#newsByFriend).set(friendId, [
      ...olderNews.filter(({ kind }) => kind !== news.kind),
      news,
    ]);
    this.announce();
  }

  readonly forgetNews = (friendId: number): void => {
    const remaining = new Map(this.#newsByFriend);
    if (!remaining.delete(friendId)) return;
    this.#newsByFriend = remaining;
    this.announce();
  };

  ask(playerName: string): void {
    this.#askedNames = new Set([...this.#askedNames, playerName]);
    this.announce();
  }

  forgetLastAsked(): void {
    this.#askedNames = new Set([...this.#askedNames].slice(0, -1));
    this.announce();
  }
}
