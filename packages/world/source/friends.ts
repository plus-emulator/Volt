import { Subscribable } from './subscribable.ts';

export const RELATIONSHIPS = ['none', 'heart', 'smile', 'skull'] as const;

export type Relationship = (typeof RELATIONSHIPS)[number];

export interface Friend {
  readonly id: number;
  readonly name: string;
  readonly figure: string;
  readonly motto: string;
  readonly isOnline: boolean;
  readonly canFollow: boolean;
  readonly canReceiveOffline: boolean;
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

export interface FriendLimits {
  readonly limit: number;
  readonly clubLimit: number;
}

const MOST_ASKED_NAMES = 200;

const NO_LIMIT: FriendLimits = { limit: Number.POSITIVE_INFINITY, clubLimit: Number.POSITIVE_INFINITY };

export class Friends extends Subscribable {
  #friendsById: ReadonlyMap<number, Friend> = new Map();
  #onlineFriendIds: ReadonlySet<number> = new Set();
  #categories: readonly FriendCategory[] = [];
  #requests: readonly FriendRequest[] = [];
  #foundPlayers: readonly FoundPlayer[] | undefined;
  #newsByFriend: ReadonlyMap<number, readonly FriendNews[]> = new Map();
  #askedNames: ReadonlySet<string> = new Set();
  #limits = NO_LIMIT;

  get friendsById(): ReadonlyMap<number, Friend> {
    return this.#friendsById;
  }

  get onlineFriendIds(): ReadonlySet<number> {
    return this.#onlineFriendIds;
  }

  get categories(): readonly FriendCategory[] {
    return this.#categories;
  }

  get requests(): readonly FriendRequest[] {
    return this.#requests;
  }

  get foundPlayers(): readonly FoundPlayer[] | undefined {
    return this.#foundPlayers;
  }

  get newsByFriend(): ReadonlyMap<number, readonly FriendNews[]> {
    return this.#newsByFriend;
  }

  get askedNames(): ReadonlySet<string> {
    return this.#askedNames;
  }

  hasRoomFor(friendCount: number): boolean {
    return this.#friendsById.size + friendCount <= this.#limits.limit;
  }

  get limits(): FriendLimits {
    return this.#limits;
  }

  limit(limits: FriendLimits): void {
    this.#limits = limits;
  }

  listCategories(categories: readonly FriendCategory[]): void {
    this.#categories = categories;
    this.announce();
  }

  describe(friends: readonly Friend[]): void {
    this.#orderOnline(friends);
    const friendsById = new Map(this.#friendsById);
    for (const friend of friends) friendsById.set(friend.id, friend);
    this.#friendsById = friendsById;
    this.announce();
    for (const { id } of friends) this.forgetRequest(id);
  }

  remove(friendId: number): void {
    const remaining = new Map(this.#friendsById);
    remaining.delete(friendId);
    this.#friendsById = remaining;
    this.#onlineFriendIds = this.#onlineFriendIds.difference(new Set([friendId]));
    this.announce();
  }

  bringForward(friendId: number): void {
    if (!this.#onlineFriendIds.has(friendId)) return;
    this.#onlineFriendIds = new Set([friendId, ...this.#onlineFriendIds]);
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
    this.bringForward(friendId);
  }

  readonly forgetNews = (friendId: number): void => {
    const remaining = new Map(this.#newsByFriend);
    if (!remaining.delete(friendId)) return;
    this.#newsByFriend = remaining;
    this.announce();
  };

  ask(playerName: string): void {
    this.#askedNames = new Set([...this.#askedNames, playerName].slice(-MOST_ASKED_NAMES));
    this.announce();
  }

  forgetLastAsked(): void {
    this.#askedNames = new Set([...this.#askedNames].slice(0, -1));
    this.announce();
  }

  #orderOnline(friends: readonly Friend[]): void {
    const onlineIds = new Set(this.#onlineFriendIds);
    const arrivedIds: number[] = [];
    for (const { id, isOnline } of friends) {
      if (!isOnline) onlineIds.delete(id);
      else if (this.#friendsById.get(id)?.isOnline === false) arrivedIds.push(id);
      else onlineIds.add(id);
    }
    this.#onlineFriendIds = new Set([...arrivedIds.toReversed(), ...onlineIds]);
  }
}
