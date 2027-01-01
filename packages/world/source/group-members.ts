import type { InvitationProgress, MemberPage, MemberRemoval } from './group.ts';
import { Subscribable } from './subscribable.ts';

export class GroupMembers extends Subscribable {
  #page: MemberPage | undefined;
  #removal: MemberRemoval | undefined;
  #invitingGroupId: number | undefined;
  readonly #invitationProgress = new Map<number, InvitationProgress>();

  get page(): MemberPage | undefined {
    return this.#page;
  }

  get removal(): MemberRemoval | undefined {
    return this.#removal;
  }

  findInvitationProgress(groupId: number, accountId: number): InvitationProgress | undefined {
    return groupId === this.#invitingGroupId ? this.#invitationProgress.get(accountId) : undefined;
  }

  list(page: MemberPage): void {
    this.#page = page;
    this.announce();
  }

  countRemoval(removal: MemberRemoval): void {
    this.#removal = removal;
    this.announce();
  }

  followInvitation(groupId: number, accountId: number, progress: InvitationProgress | undefined): void {
    if (groupId !== this.#invitingGroupId) this.#invitationProgress.clear();
    this.#invitingGroupId = groupId;
    if (progress) this.#invitationProgress.set(accountId, progress);
    else this.#invitationProgress.delete(accountId);
    this.announce();
  }

  forget(): void {
    this.#page = undefined;
    this.#removal = undefined;
    this.#invitationProgress.clear();
    this.announce();
  }
}
