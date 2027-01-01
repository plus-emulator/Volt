import { Subscribable } from './subscribable.ts';

export interface MessageRefusal {
  readonly reason: 'friendMuted' | 'playerMuted' | 'offline' | 'notFriend' | 'busy' | 'undelivered' | 'rejected';
  readonly detail: string;
}

export interface ConversationLine {
  readonly kind: 'message' | 'invitation' | 'arrival' | 'departure';
  readonly id: string;
  readonly confirmationId: number;
  readonly text: string;
  readonly habbiconId: number;
  readonly isOwn: boolean;
  readonly isWaiting: boolean;
  readonly isSentOffline: boolean;
  readonly sentAt: number;
  readonly refusal: MessageRefusal | undefined;
}

export interface Conversation {
  readonly lines: readonly ConversationLine[];
  readonly unreadCount: number;
  readonly history: 'unasked' | 'loading' | 'partial' | 'complete';
}

type ConversationChange =
  | { readonly kind: 'started' | 'left'; readonly friendId: number }
  | { readonly kind: 'received'; readonly friendId: number; readonly lineKind: ConversationLine['kind'] };

const LONGEST_CONVERSATION = 500;

const EMPTY_CONVERSATION: Conversation = { lines: [], unreadCount: 0, history: 'unasked' };

export const createEventLine = (kind: ConversationLine['kind'], text: string): ConversationLine => ({
  kind,
  id: '',
  confirmationId: 0,
  text,
  habbiconId: 0,
  isOwn: false,
  isWaiting: false,
  isSentOffline: false,
  sentAt: Date.now(),
  refusal: undefined,
});

const isWaitingLine = ({ isWaiting }: ConversationLine): boolean => isWaiting;

export class Conversations extends Subscribable<[change?: ConversationChange]> {
  #conversationsById: ReadonlyMap<number, Conversation> = new Map();
  #friendIds: readonly number[] = [];
  #lastConfirmationId = 0;

  get friendIds(): readonly number[] {
    return this.#friendIds;
  }

  get unreadCount(): number {
    return this.#conversationsById.values().reduce((total, { unreadCount }) => total + unreadCount, 0);
  }

  find(friendId: number): Conversation {
    return this.#conversationsById.get(friendId) ?? EMPTY_CONVERSATION;
  }

  markRead(friendId: number): void {
    this.#change(friendId, { unreadCount: 0 });
  }

  forget(friendId: number): void {
    const remaining = new Map(this.#conversationsById);
    remaining.delete(friendId);
    this.#keep(remaining);
    this.announce({ kind: 'left', friendId });
  }

  startMessage(friendId: number, content: Pick<ConversationLine, 'text' | 'habbiconId' | 'isSentOffline'>): number {
    this.#lastConfirmationId += 1;
    this.#append(friendId, {
      ...content,
      kind: 'message',
      id: '',
      confirmationId: this.#lastConfirmationId,
      isOwn: true,
      isWaiting: true,
      sentAt: Date.now(),
      refusal: undefined,
    });
    return this.#lastConfirmationId;
  }

  receive(friendId: number, line: ConversationLine): void {
    const { lines } = this.find(friendId);
    const isConfirmation = ({ confirmationId, isOwn }: ConversationLine): boolean =>
      isOwn && line.isOwn && confirmationId > 0 && confirmationId === line.confirmationId;
    if (lines.some(isConfirmation)) {
      this.#change(friendId, {
        lines: lines.map((known) => (isConfirmation(known) ? { ...line, isSentOffline: known.isSentOffline } : known)),
      });
      return;
    }
    this.#append(friendId, line, line.isOwn ? undefined : { kind: 'received', friendId, lineKind: line.kind });
  }

  receiveInvitation(friendId: number, text: string): void {
    this.receive(friendId, createEventLine('invitation', text));
  }

  notePresence(friendId: number, isOnline: boolean): void {
    if (this.#conversationsById.has(friendId)) {
      this.#append(friendId, createEventLine(isOnline ? 'arrival' : 'departure', ''));
    }
  }

  startHistory(friendId: number): string | undefined {
    const { history, lines } = this.find(friendId);
    if (history === 'loading' || history === 'complete') return undefined;
    this.#change(friendId, { history: 'loading' });
    return lines.find(({ id }) => id !== '')?.id ?? '';
  }

  receiveHistory(friendId: number, pastLines: readonly ConversationLine[]): void {
    const { history, lines } = this.find(friendId);
    if (history !== 'loading') return;
    const knownIds = new Set(lines.map(({ id }) => id));
    this.#change(friendId, {
      lines: [...pastLines.filter(({ id }) => !knownIds.has(id)), ...lines],
      history: pastLines.length > 0 ? 'partial' : 'complete',
    });
  }

  refuse(friendId: number, refusal: MessageRefusal): void {
    const { lines } = this.find(friendId);
    const refused = lines.find(isWaitingLine);
    if (!refused) return;
    this.#change(friendId, {
      lines: lines.map((line) => (line === refused ? { ...line, isWaiting: false, refusal } : line)),
    });
  }

  refuseWaiting(refusal: MessageRefusal): boolean {
    const [friendId] = this.#conversationsById.entries().find(([, { lines }]) => lines.some(isWaitingLine)) ?? [];
    if (friendId === undefined) return false;
    this.refuse(friendId, refusal);
    return true;
  }

  #append(friendId: number, line: ConversationLine, received?: ConversationChange): void {
    const { history, lines, unreadCount } = this.find(friendId);
    const isFull = lines.length >= LONGEST_CONVERSATION;
    this.#change(
      friendId,
      {
        lines: [...lines.slice(1 - LONGEST_CONVERSATION), line],
        history: isFull && history === 'complete' ? 'partial' : history,
        unreadCount: received ? unreadCount + 1 : unreadCount,
      },
      received,
    );
  }

  #keep(conversationsById: ReadonlyMap<number, Conversation>): void {
    if (conversationsById.size !== this.#friendIds.length) this.#friendIds = [...conversationsById.keys()];
    this.#conversationsById = conversationsById;
  }

  #change(friendId: number, change: Partial<Conversation>, received?: ConversationChange): void {
    const isNew = !this.#conversationsById.has(friendId);
    this.#keep(new Map(this.#conversationsById).set(friendId, { ...this.find(friendId), ...change }));
    if (isNew) this.announce({ kind: 'started', friendId });
    if (received || !isNew) this.announce(received);
  }
}
