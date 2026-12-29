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
  readonly endsAt: number | undefined;
  readonly counts: VoteCounts;
  readonly votes: ReadonlyMap<number, keyof VoteCounts>;
}

export class RoomPolls extends Subscribable {
  #offer: PollOffer | undefined;
  #poll: Poll | undefined;
  #quickPoll: QuickPoll | undefined;

  constructor(room: Room) {
    super();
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
  }

  finishQuickPoll(counts: VoteCounts): void {
    if (this.#quickPoll) this.showQuickPoll({ ...this.#quickPoll, counts, endsAt: undefined, votes: new Map() });
  }

  readonly closeQuickPoll = (): void => this.showQuickPoll(undefined);
}
