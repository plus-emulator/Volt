import type { BadgeRarity } from './badges.ts';
import { forgetOldest } from './forget-oldest.ts';
import type { Relationship } from './friends.ts';
import type { RoomGroup } from './group.ts';
import { Subscribable } from './subscribable.ts';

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

const MOST_RELATIONSHIP_LISTS = 50;
const NO_RELATIONSHIPS: readonly RelationshipSummary[] = [];

export class Profile extends Subscribable {
  #shown: PlayerProfile | undefined;
  readonly #relationshipsByAccount = new Map<number, readonly RelationshipSummary[]>();

  get shown(): PlayerProfile | undefined {
    return this.#shown;
  }

  findRelationships(accountId: number): readonly RelationshipSummary[] {
    return this.#relationshipsByAccount.get(accountId) ?? NO_RELATIONSHIPS;
  }

  readonly close = (): void => this.#show(undefined);

  open(profile: PlayerProfile): void {
    this.#show(profile);
  }

  listRelationships(accountId: number, relationships: readonly RelationshipSummary[]): void {
    this.#relationshipsByAccount.delete(accountId);
    this.#relationshipsByAccount.set(accountId, relationships);
    forgetOldest(this.#relationshipsByAccount, MOST_RELATIONSHIP_LISTS);
    this.announce();
  }

  #show(profile: PlayerProfile | undefined): void {
    this.#shown = profile;
    this.announce();
  }
}
