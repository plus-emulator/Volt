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

export type FriendRefusal =
  | 'listFull'
  | 'blockedByThem'
  | 'blockedByYou'
  | 'rejected'
  | 'notFriend'
  | 'offline'
  | 'outsideRooms'
  | 'followingForbidden'
  | 'sameRoom';

export type FriendsChange =
  | { readonly kind: 'friends' }
  | { readonly kind: 'requests' }
  | { readonly kind: 'playersFound' }
  | { readonly kind: 'refused'; readonly reason: FriendRefusal };

export class Friends {
  #friendsById: ReadonlyMap<number, Friend> = new Map();
  #categories: readonly FriendCategory[] = [];
  #requests: readonly FriendRequest[] = [];
  #foundPlayers: readonly FoundPlayer[] = [];
  #askedNames: ReadonlySet<string> = new Set();
  #limit = Number.POSITIVE_INFINITY;
  readonly #listeners = new Set<(change: FriendsChange) => void>();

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

  get askedNames(): ReadonlySet<string> {
    return this.#askedNames;
  }

  get isFull(): boolean {
    return this.#friendsById.size >= this.#limit;
  }

  subscribe(listener: (change: FriendsChange) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  limit(limit: number): void {
    this.#limit = limit;
  }

  listCategories(categories: readonly FriendCategory[]): void {
    this.#categories = categories;
    this.#announce({ kind: 'friends' });
  }

  describe(friends: readonly Friend[]): void {
    const described = friends.map((friend) => [friend.id, friend] as const);
    this.#friendsById = new Map([...this.#friendsById, ...described]);
    this.#announce({ kind: 'friends' });
    for (const { id } of friends) this.forgetRequest(id);
  }

  remove(friendId: number): void {
    const remaining = new Map(this.#friendsById);
    remaining.delete(friendId);
    this.#friendsById = remaining;
    this.#announce({ kind: 'friends' });
  }

  listRequests(requests: readonly FriendRequest[]): void {
    this.#requests = requests;
    this.#announce({ kind: 'requests' });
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
    this.#announce({ kind: 'playersFound' });
  }

  ask(playerName: string): void {
    this.#askedNames = new Set([...this.#askedNames, playerName]);
    this.#announce({ kind: 'requests' });
  }

  refuseRequest(reason: FriendRefusal): void {
    this.#askedNames = new Set([...this.#askedNames].slice(0, -1));
    this.refuse(reason);
  }

  refuse(reason: FriendRefusal): void {
    this.#announce({ kind: 'refused', reason });
  }

  #announce(change: FriendsChange): void {
    for (const listener of this.#listeners) listener(change);
  }
}
