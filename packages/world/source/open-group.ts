import type { GroupDetails, GroupManagement, MemberPage, MemberRemoval } from './group.ts';
import { Subscribable } from './subscribable.ts';

export class OpenGroup extends Subscribable {
  #details: GroupDetails | undefined;
  #management: GroupManagement | undefined;
  #memberPage: MemberPage | undefined;
  #removal: MemberRemoval | undefined;

  get details(): GroupDetails | undefined {
    return this.#details;
  }

  get management(): GroupManagement | undefined {
    return this.#management?.groupId === this.#details?.id ? this.#management : undefined;
  }

  get memberPage(): MemberPage | undefined {
    return this.#memberPage?.groupId === this.#details?.id ? this.#memberPage : undefined;
  }

  get removal(): MemberRemoval | undefined {
    return this.#removal;
  }

  open(details: GroupDetails): void {
    if (details.id !== this.#details?.id) this.#removal = undefined;
    this.#details = details;
    this.announce();
  }

  refresh(details: GroupDetails): void {
    if (this.#details?.id === details.id) this.open(details);
  }

  manage(management: GroupManagement): void {
    this.#management = management;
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

  readonly close = (): void => {
    this.#details = undefined;
    this.#management = undefined;
    this.#memberPage = undefined;
    this.forgetRemoval();
  };
}
