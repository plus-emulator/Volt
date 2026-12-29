import type { BadgeRarity } from './badges.ts';
import type { Relationship } from './friends.ts';
import type { RoomGroup } from './group.ts';

interface ProfileGroup extends RoomGroup {
  readonly isFavourite: boolean;
}

interface RarityCount {
  readonly rarity: BadgeRarity;
  readonly badgeCount: number;
}

export interface PlayerProfile {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly motto: string;
  readonly registeredOn: Date | undefined;
  readonly secondsSinceVisit: number;
  readonly isOnline: boolean;
  readonly isFriend: boolean;
  readonly hasAskedFriendship: boolean;
  readonly friendCount: number;
  readonly level: number;
  readonly achievementScore: number;
  readonly badgeCount: number;
  readonly badgeRank: number | undefined;
  readonly rarityCounts: readonly RarityCount[];
  readonly groups: readonly ProfileGroup[];
}

export interface RelationshipSummary {
  readonly relationship: Relationship;
  readonly friendCount: number;
  readonly friendId: number;
  readonly friendName: string;
  readonly friendFigure: string;
}

const NO_RELATIONSHIPS: readonly RelationshipSummary[] = [];

export class Profile {
  #shown: PlayerProfile | undefined;
  #relationshipsOwnerId = 0;
  #relationships = NO_RELATIONSHIPS;
  readonly #listeners = new Set<() => void>();

  get shown(): PlayerProfile | undefined {
    return this.#shown;
  }

  get relationships(): readonly RelationshipSummary[] {
    return this.#relationshipsOwnerId === this.#shown?.accountId ? this.#relationships : NO_RELATIONSHIPS;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  readonly close = (): void => this.#show(undefined);

  open(profile: PlayerProfile): void {
    this.#show(profile);
  }

  listRelationships(accountId: number, relationships: readonly RelationshipSummary[]): void {
    this.#relationshipsOwnerId = accountId;
    this.#relationships = relationships;
    this.#announce();
  }

  #show(profile: PlayerProfile | undefined): void {
    this.#shown = profile;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
