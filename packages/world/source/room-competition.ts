import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export const ENTRY_STAGES = [
  'entered',
  'open',
  'confirming',
  'furnitureMissing',
  'doorClosed',
  'roomTooOld',
  'rulesUnread',
] as const;

export const VOTE_ACCESSES = ['allowed', 'perkMissing', 'badgeMissing'] as const;

interface CompetitionReference {
  readonly competitionId: number;
  readonly code: string;
}

export interface CompetitionEntry extends CompetitionReference {
  readonly kind: 'entry';
  readonly stage: (typeof ENTRY_STAGES)[number];
  readonly requiredClassNames: readonly string[];
  readonly missingClassNames: ReadonlySet<string>;
}

export interface CompetitionVote extends CompetitionReference {
  readonly kind: 'vote';
  readonly access: (typeof VOTE_ACCESSES)[number];
  readonly votesLeft: number;
}

export type CompetitionInvitation = CompetitionEntry | CompetitionVote;

export class RoomCompetition extends Subscribable {
  #invitation: CompetitionInvitation | undefined;
  #isMuted = false;
  #enteredRoomId: number | undefined;

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'cleared' && this.#invitation) this.invite(undefined);
    });
  }

  get invitation(): CompetitionInvitation | undefined {
    return this.#invitation;
  }

  get isMuted(): boolean {
    return this.#isMuted;
  }

  get enteredRoomId(): number | undefined {
    return this.#enteredRoomId;
  }

  invite(invitation: CompetitionInvitation | undefined): void {
    this.#invitation = invitation;
    this.announce();
  }

  mute(): void {
    this.#isMuted = true;
    this.invite(undefined);
  }

  unmute(): void {
    this.#isMuted = false;
  }

  noteEntry(roomId: number | undefined): void {
    this.#enteredRoomId = roomId;
    this.announce();
  }
}
