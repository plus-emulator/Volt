import type {
  AskedRemoval,
  GroupDetails,
  GroupManagement,
  InvitationProgress,
  MemberPage,
  MemberRemoval,
  MemberSearch,
  WantedGroupPart,
} from './group.ts';
import { Subscribable } from './subscribable.ts';

export class OpenGroup extends Subscribable {
  #details: GroupDetails | undefined;
  #management: GroupManagement | undefined;
  #memberPage: MemberPage | undefined;
  #memberSearch: MemberSearch | undefined;
  #askedRemoval: AskedRemoval | undefined;
  #removal: MemberRemoval | undefined;
  #wantedPart: WantedGroupPart | undefined;
  #foundedId: number | undefined;
  readonly #invitationProgress = new Map<number, InvitationProgress>();
  #clubNeed: 'join' | 'manage' | undefined;

  get details(): GroupDetails | undefined {
    return this.#details;
  }

  get management(): GroupManagement | undefined {
    return this.#management?.groupId === this.#details?.id ? this.#management : undefined;
  }

  get memberPage(): MemberPage | undefined {
    return this.#memberPage?.groupId === this.#details?.id ? this.#memberPage : undefined;
  }

  get memberSearch(): MemberSearch | undefined {
    return this.#memberSearch;
  }

  get wantedPart(): WantedGroupPart | undefined {
    return this.#wantedPart?.groupId === this.#details?.id ? this.#wantedPart : undefined;
  }

  get isFounded(): boolean {
    return this.#foundedId !== undefined && this.#foundedId === this.#details?.id;
  }

  open(details: GroupDetails): void {
    if (details.id !== this.#details?.id) {
      this.#removal = undefined;
      this.#invitationProgress.clear();
    }
    this.#details = details;
    this.announce();
  }

  refresh(details: GroupDetails): void {
    if (this.#details?.id === details.id) this.open(details);
  }

  get clubNeed(): 'join' | 'manage' | undefined {
    return this.#clubNeed;
  }

  needClub(action?: 'join' | 'manage'): void {
    this.#clubNeed = action;
    this.announce();
  }

  refuseJoining(): void {
    if (this.#details) this.open({ ...this.#details });
  }

  markFounded(groupId: number): void {
    this.#foundedId = groupId;
    this.announce();
  }

  readonly forgetFounded = (): void => {
    this.#foundedId = undefined;
    this.announce();
  };

  wantPart(wanted: WantedGroupPart): void {
    this.#wantedPart = wanted;
    this.announce();
  }

  manage(management: GroupManagement): void {
    this.#management = management;
    this.announce();
  }

  searchMembers(search: MemberSearch): void {
    this.#memberSearch = search;
    this.announce();
  }

  listMembers(memberPage: MemberPage): void {
    this.#memberPage = memberPage;
    this.announce();
  }

  askRemoval(asked: AskedRemoval): void {
    this.#askedRemoval = asked;
  }

  countRemoval({ accountId, furnitureCount }: Omit<MemberRemoval, 'groupId'>): void {
    if (this.#askedRemoval?.accountId !== accountId) return;
    this.#removal = { ...this.#askedRemoval, furnitureCount };
    this.announce();
  }

  readonly findRemoval = (groupId: number, accountId: number): MemberRemoval | undefined =>
    this.#removal?.groupId === groupId && this.#removal.accountId === accountId ? this.#removal : undefined;

  readonly forgetRemoval = (): void => {
    this.#askedRemoval = undefined;
    this.#removal = undefined;
    this.announce();
  };

  readonly findInvitationProgress = (accountId: number): InvitationProgress | undefined =>
    this.#invitationProgress.get(accountId);

  followInvitation(groupId: number, accountId: number, progress: InvitationProgress | undefined): void {
    if (groupId !== this.#details?.id) return;
    if (progress) this.#invitationProgress.set(accountId, progress);
    else this.#invitationProgress.delete(accountId);
    this.announce();
  }

  readonly close = (): void => {
    this.#invitationProgress.clear();
    this.#details = undefined;
    this.#management = undefined;
    this.#memberPage = undefined;
    this.#memberSearch = undefined;
    this.#wantedPart = undefined;
    this.#foundedId = undefined;
    this.forgetRemoval();
  };
}
