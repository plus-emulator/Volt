import type {
  GroupDetails,
  GroupManagement,
  InvitationProgress,
  MemberPage,
  MemberRemoval,
  MemberSearch,
  WantedMembers,
} from './group.ts';
import { Subscribable } from './subscribable.ts';

export class OpenGroup extends Subscribable {
  #details: GroupDetails | undefined;
  #management: GroupManagement | undefined;
  #memberPage: MemberPage | undefined;
  #memberSearch: MemberSearch | undefined;
  #removal: MemberRemoval | undefined;
  #wantedMembers: WantedMembers | undefined;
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

  get wantedMembers(): WantedMembers | undefined {
    return this.#wantedMembers?.groupId === this.#details?.id ? this.#wantedMembers : undefined;
  }

  get isFounded(): boolean {
    return this.#foundedId !== undefined && this.#foundedId === this.#details?.id;
  }

  get removal(): MemberRemoval | undefined {
    return this.#removal;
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

  markFounded(groupId: number): void {
    this.#foundedId = groupId;
    this.announce();
  }

  readonly forgetFounded = (): void => {
    this.#foundedId = undefined;
    this.announce();
  };

  wantMembers(wanted: WantedMembers): void {
    this.#wantedMembers = wanted;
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

  askRemoval(removal: MemberRemoval): void {
    this.#removal = removal;
    this.announce();
  }

  readonly forgetRemoval = (): void => {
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
    this.#wantedMembers = undefined;
    this.#foundedId = undefined;
    this.forgetRemoval();
  };
}
