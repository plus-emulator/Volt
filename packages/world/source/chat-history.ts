import type { Avatar } from './avatar.ts';
import type { Room } from './room.ts';
import type { Speech } from './room-change.ts';
import { Subscribable } from './subscribable.ts';

const LONGEST_HISTORY = 1000;

export interface PastSpeech {
  readonly id: number;
  readonly roomId: number;
  readonly speaker: Pick<Avatar, 'accountId' | 'kind' | 'name'>;
  readonly text: string;
  readonly volume: Speech['volume'];
  readonly spokenAt: number;
}

export class ChatHistory extends Subscribable {
  #speeches: readonly PastSpeech[] = [];
  #lastId = 0;

  constructor(room: Room) {
    super();
    room.subscribe((change) => {
      if (change.kind === 'speech') this.#remember(change.speech, room.visit.roomId);
    });
  }

  get speeches(): readonly PastSpeech[] {
    return this.#speeches;
  }

  listSpeechesOf(accountId: number): readonly PastSpeech[] {
    return this.#speeches.filter(({ speaker }) => speaker.kind === 'player' && speaker.accountId === accountId);
  }

  #remember({ speaker: { accountId, kind, name }, text, volume }: Speech, roomId: number): void {
    this.#lastId += 1;
    const speech = { id: this.#lastId, roomId, speaker: { accountId, kind, name }, text, volume, spokenAt: Date.now() };
    this.#speeches = [...this.#speeches.slice(1 - LONGEST_HISTORY), speech];
    this.announce();
  }
}
