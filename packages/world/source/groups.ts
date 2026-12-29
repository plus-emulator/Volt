import type { FoundingOptions, GroupInvitationPolicy, GroupLook, GroupPage, RoomGroup } from './group.ts';
import type { BadgeKit } from './group-badge.ts';

export interface OwnGroup extends RoomGroup, GroupLook {
  readonly hasForum: boolean;
  readonly isOwner: boolean;
}

export class Groups {
  #own: readonly OwnGroup[] | undefined;
  #page: GroupPage | undefined;
  #foundingOptions: FoundingOptions | undefined;
  #badgeKit: BadgeKit | undefined;
  #badgesByGroupId: ReadonlyMap<number, string> = new Map();
  #invitationCount = 0;
  #invitationPolicy: GroupInvitationPolicy | undefined;
  readonly #listeners = new Set<() => void>();

  get own(): readonly OwnGroup[] | undefined {
    return this.#own;
  }

  get page(): GroupPage | undefined {
    return this.#page;
  }

  get foundingOptions(): FoundingOptions | undefined {
    return this.#foundingOptions;
  }

  get badgeKit(): BadgeKit | undefined {
    return this.#badgeKit;
  }

  get invitationCount(): number {
    return this.#invitationCount;
  }

  get invitationPolicy(): GroupInvitationPolicy | undefined {
    return this.#invitationPolicy;
  }

  get badgesByGroupId(): ReadonlyMap<number, string> {
    return this.#badgesByGroupId;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  replaceOwn(own: readonly OwnGroup[]): void {
    this.#own = own;
    this.#announce();
  }

  showPage(page: GroupPage): void {
    this.#page = page;
    this.#announce();
  }

  readonly closePage = (): void => {
    this.#page = undefined;
    this.#announce();
  };

  prepareFounding(options: FoundingOptions): void {
    this.#foundingOptions = options;
    this.#announce();
  }

  readonly stopFounding = (): void => {
    this.#foundingOptions = undefined;
    this.#announce();
  };

  receiveBadgeKit(badgeKit: BadgeKit): void {
    this.#badgeKit = badgeKit;
    this.#announce();
  }

  addBadges(badges: Iterable<readonly [groupId: number, badge: string]>): void {
    this.#badgesByGroupId = new Map([...this.#badgesByGroupId, ...badges]);
    this.#announce();
  }

  countInvitations(invitationCount: number): void {
    this.#invitationCount = invitationCount;
    this.#announce();
  }

  chooseInvitationPolicy(invitationPolicy: GroupInvitationPolicy): void {
    this.#invitationPolicy = invitationPolicy;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
