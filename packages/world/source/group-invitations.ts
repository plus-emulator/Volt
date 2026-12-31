import type { GroupInvitationPolicy, RoomGroupInvitation } from './group.ts';
import { Subscribable } from './subscribable.ts';

const MOST_WAITING = 20;
const MOST_QUIET_ROOMS = 100;

export type QuietPlace = 'room' | 'everywhere';

export class GroupInvitations extends Subscribable {
  #waiting: readonly RoomGroupInvitation[] = [];
  #refusal: number | undefined;
  #policy: GroupInvitationPolicy | undefined;
  #isPolicyPending = false;
  #isDecliningAll = false;
  #isQuietEverywhere = false;
  readonly #quietRoomIds = new Set<number>();
  readonly #answeredIds = new Set<number>();

  get asking(): RoomGroupInvitation | undefined {
    return this.#waiting[0];
  }

  get refusal(): number | undefined {
    return this.#refusal;
  }

  get policy(): GroupInvitationPolicy | undefined {
    return this.#policy;
  }

  get isPolicyPending(): boolean {
    return this.#isPolicyPending;
  }

  get isDecliningAll(): boolean {
    return this.#isDecliningAll;
  }

  readonly isAnswered = (invitationId: number): boolean => this.#isDecliningAll || this.#answeredIds.has(invitationId);

  ask(invitation: RoomGroupInvitation): boolean {
    if (this.#isQuiet(invitation) || this.#waiting.length === MOST_WAITING) return false;
    this.#replace([...this.#waiting, invitation]);
    return true;
  }

  withdraw(invitationId: number): void {
    this.#answeredIds.delete(invitationId);
    this.#replace(this.#waiting.filter(({ id }) => id !== invitationId));
  }

  readonly postpone = (): void => {
    this.#replace(this.#waiting.slice(1).filter((invitation) => !this.#isQuiet(invitation)));
  };

  readonly keepQuiet = (place: QuietPlace | undefined): void => {
    const roomId = this.asking?.roomId;
    this.#isQuietEverywhere = place === 'everywhere';
    if (roomId === undefined) return;
    if (place !== 'room') this.#quietRoomIds.delete(roomId);
    else if (this.#quietRoomIds.size < MOST_QUIET_ROOMS) this.#quietRoomIds.add(roomId);
  };

  followAnswer(invitationId: number): void {
    this.#answeredIds.add(invitationId);
    this.announce();
  }

  refuse(invitationId: number, reason: number): void {
    this.#answeredIds.delete(invitationId);
    if (this.asking?.id === invitationId) this.#refusal = reason;
    this.announce();
  }

  startDecliningAll(): void {
    this.#isDecliningAll = true;
    this.announce();
  }

  finishDecliningAll(isDone: boolean): void {
    this.#isDecliningAll = false;
    this.#replace(isDone ? [] : this.#waiting);
  }

  awaitPolicy(): void {
    this.#isPolicyPending = true;
    this.announce();
  }

  showPolicy(policy: GroupInvitationPolicy): void {
    this.#policy = policy;
    this.#isPolicyPending = false;
    this.announce();
  }

  #isQuiet({ roomId }: RoomGroupInvitation): boolean {
    return this.#isQuietEverywhere || this.#quietRoomIds.has(roomId);
  }

  #replace(waiting: readonly RoomGroupInvitation[]): void {
    if (waiting[0] !== this.asking) this.#refusal = undefined;
    this.#waiting = waiting;
    this.announce();
  }
}
