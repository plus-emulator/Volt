import type { Poll, PollOffer } from './poll.ts';
import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export interface VoteCounts {
  readonly yes: number;
  readonly no: number;
}

export interface QuickPoll {
  readonly questionId: number;
  readonly text: string;
  readonly closesAt: number;
  readonly isOver: boolean;
  readonly counts: VoteCounts;
  readonly votes: ReadonlyMap<number, keyof VoteCounts>;
}

const VOTE_GESTURES: Readonly<Record<keyof VoteCounts, string>> = { yes: 'smile', no: 'sulk' };

export class RoomPolls extends Subscribable {
  readonly #room: Room;
  #offer: PollOffer | undefined;
  #poll: Poll | undefined;
  #quickPoll: QuickPoll | undefined;

  constructor(room: Room) {
    super();
    this.#room = room;
    room.subscribe(({ kind }) => {
      if (kind !== 'cleared') return;
      this.closePoll();
      this.showQuickPoll(undefined);
    });
  }

  get hasPoll(): boolean {
    return [this.#offer, this.#poll, this.#quickPoll].some((shown) => shown !== undefined);
  }

  get offer(): PollOffer | undefined {
    return this.#offer;
  }

  get poll(): Poll | undefined {
    return this.#poll;
  }

  get quickPoll(): QuickPoll | undefined {
    return this.#quickPoll;
  }

  offerPoll(offer: PollOffer): void {
    this.#offer = offer;
    this.announce();
  }

  openPoll(poll: Poll): void {
    this.#offer = undefined;
    this.#poll = poll;
    this.announce();
  }

  readonly closePoll = (): void => {
    this.#offer = undefined;
    this.#poll = undefined;
    this.announce();
  };

  showQuickPoll(quickPoll: QuickPoll | undefined): void {
    this.#quickPoll = quickPoll;
    this.announce();
  }

  countVote(accountId: number, vote: keyof VoteCounts, counts: VoteCounts): void {
    if (!this.#quickPoll) return;
    const votes = new Map(this.#quickPoll.votes).set(accountId, vote);
    this.showQuickPoll({ ...this.#quickPoll, counts, votes });
    const voter = this.#room.avatars
      .values()
      .find((avatar) => avatar.kind === 'player' && avatar.accountId === accountId);
    if (voter) this.#room.perform({ kind: 'gesture', roomIndex: voter.roomIndex, gesture: VOTE_GESTURES[vote] });
  }

  finishQuickPoll(counts: VoteCounts, closesAt: number): void {
    if (!this.#quickPoll) return;
    this.showQuickPoll({ ...this.#quickPoll, counts, closesAt, isOver: true, votes: new Map() });
  }

  readonly closeQuickPoll = (): void => this.showQuickPoll(undefined);
}
