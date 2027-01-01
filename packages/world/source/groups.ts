import type { FoundingOptions, GroupDetails, GroupLook, GroupManagement, GroupPage, RoomGroup } from './group.ts';
import { forgetOldest } from './forget-oldest.ts';
import type { BadgeKit } from './group-badge.ts';
import { Subscribable } from './subscribable.ts';

const MOST_KEPT_GROUPS = 500;

export interface OwnGroup extends RoomGroup, GroupLook {
  readonly hasForum: boolean;
  readonly isFavourite: boolean;
  readonly isOwner: boolean;
}

export type GroupsChange =
  | { readonly kind: 'foundingOffered'; readonly options: FoundingOptions }
  | { readonly kind: 'founded' | 'forgotten'; readonly groupId: number }
  | { readonly kind: 'clubNeeded'; readonly action: 'join' | 'manage' };

export class Groups extends Subscribable<[change?: GroupsChange]> {
  #own: readonly OwnGroup[] | undefined;
  #page: GroupPage | undefined;
  #foundingRefusalCount = 0;
  #badgeKit: BadgeKit | undefined;
  #badgesByGroupId: ReadonlyMap<number, string> = new Map();
  #invitationCount = 0;
  #management: GroupManagement | undefined;
  readonly #detailsById = new Map<number, GroupDetails>();

  get own(): readonly OwnGroup[] | undefined {
    return this.#own;
  }

  get page(): GroupPage | undefined {
    return this.#page;
  }

  get foundingRefusalCount(): number {
    return this.#foundingRefusalCount;
  }

  get badgeKit(): BadgeKit | undefined {
    return this.#badgeKit;
  }

  get invitationCount(): number {
    return this.#invitationCount;
  }

  get management(): GroupManagement | undefined {
    return this.#management;
  }

  get detailsById(): ReadonlyMap<number, GroupDetails> {
    return this.#detailsById;
  }

  describe(details: GroupDetails): void {
    this.#detailsById.delete(details.id);
    this.#detailsById.set(details.id, details);
    forgetOldest(this.#detailsById, MOST_KEPT_GROUPS);
    this.announce();
  }

  forget(groupId: number): void {
    this.#detailsById.delete(groupId);
    this.announce({ kind: 'forgotten', groupId });
  }

  get badgesByGroupId(): ReadonlyMap<number, string> {
    return this.#badgesByGroupId;
  }

  replaceOwn(own: readonly OwnGroup[]): void {
    this.#own = own;
    this.announce();
  }

  showPage(page: GroupPage): void {
    this.#page = page;
    this.announce();
  }

  closePage(): void {
    this.#page = undefined;
    this.announce();
  }

  manage(management: GroupManagement): void {
    this.#management = management;
    this.announce();
  }

  offerFounding(options: FoundingOptions): void {
    this.announce({ kind: 'foundingOffered', options });
  }

  finishFounding(groupId: number): void {
    this.announce({ kind: 'founded', groupId });
  }

  needClub(action: 'join' | 'manage'): void {
    this.announce({ kind: 'clubNeeded', action });
  }

  refuseFounding(): void {
    this.#foundingRefusalCount += 1;
    this.announce();
  }

  receiveBadgeKit(badgeKit: BadgeKit): void {
    this.#badgeKit = badgeKit;
    this.announce();
  }

  addBadges(badges: Iterable<readonly [groupId: number, badge: string]>): void {
    const badgesByGroupId = new Map(this.#badgesByGroupId);
    for (const [groupId, badge] of badges) {
      badgesByGroupId.delete(groupId);
      badgesByGroupId.set(groupId, badge);
    }
    forgetOldest(badgesByGroupId, MOST_KEPT_GROUPS);
    this.#badgesByGroupId = badgesByGroupId;
    this.announce();
  }

  countInvitations(invitationCount: number): void {
    this.#invitationCount = invitationCount;
    this.announce();
  }
}
