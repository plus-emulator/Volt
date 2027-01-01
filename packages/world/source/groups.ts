import type { FoundingOptions, GroupDetails, GroupLook, GroupPage, RoomGroup } from './group.ts';
import { forgetOldest } from './forget-oldest.ts';
import type { BadgeKit } from './group-badge.ts';
import { Subscribable } from './subscribable.ts';

const MOST_GROUP_BADGES = 500;

export interface OwnGroup extends RoomGroup, GroupLook {
  readonly hasForum: boolean;
  readonly isFavourite: boolean;
  readonly isOwner: boolean;
}

export class Groups extends Subscribable {
  #own: readonly OwnGroup[] | undefined;
  #page: GroupPage | undefined;
  #foundingOptions: FoundingOptions | undefined;
  #foundingRefusalCount = 0;
  #badgeKit: BadgeKit | undefined;
  #badgesByGroupId: ReadonlyMap<number, string> = new Map();
  #invitationCount = 0;
  #described: GroupDetails | undefined;
  #roomGroupId: number | undefined;
  #roomGroup: GroupDetails | undefined;
  #joiningRefusalCount = 0;

  get own(): readonly OwnGroup[] | undefined {
    return this.#own;
  }

  get page(): GroupPage | undefined {
    return this.#page;
  }

  get foundingOptions(): FoundingOptions | undefined {
    return this.#foundingOptions;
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

  get described(): GroupDetails | undefined {
    return this.#described;
  }

  get roomGroupId(): number | undefined {
    return this.#roomGroupId;
  }

  get roomGroup(): GroupDetails | undefined {
    return this.#roomGroup;
  }

  get joiningRefusalCount(): number {
    return this.#joiningRefusalCount;
  }

  describe(details: GroupDetails): void {
    this.#described = details;
    if (details.id === this.#roomGroupId) this.#roomGroup = details;
    this.announce();
  }

  refuseJoining(): void {
    this.#joiningRefusalCount += 1;
    this.announce();
  }

  followRoomGroup(groupId: number | undefined): void {
    this.#roomGroupId = groupId;
    this.#roomGroup = undefined;
    this.announce();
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

  readonly closePage = (): void => {
    this.#page = undefined;
    this.announce();
  };

  prepareFounding(options: FoundingOptions): void {
    this.#foundingOptions = options;
    this.announce();
  }

  refuseFounding(): void {
    this.#foundingRefusalCount += 1;
    this.announce();
  }

  readonly stopFounding = (): void => {
    this.#foundingOptions = undefined;
    this.announce();
  };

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
    forgetOldest(badgesByGroupId, MOST_GROUP_BADGES);
    this.#badgesByGroupId = badgesByGroupId;
    this.announce();
  }

  countInvitations(invitationCount: number): void {
    this.#invitationCount = invitationCount;
    this.announce();
  }
}
