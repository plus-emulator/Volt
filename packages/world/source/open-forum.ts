import type { Forum, ForumMessage, ForumMessagePage, ForumThread, ForumThreadPage } from './forum.ts';
import { Subscribable } from './subscribable.ts';

export interface OpenThread {
  readonly thread: ForumThread;
  readonly firstUnreadPosition: number;
  readonly page: ForumMessagePage | undefined;
}

const countRead = ({ messageCount, unreadCount }: ForumThread): number => messageCount - unreadCount;

export class OpenForum extends Subscribable<[change?: 'refused']> {
  #groupId: number | undefined;
  #forum: Forum | undefined;
  #threadPage: ForumThreadPage | undefined;
  #openThread: OpenThread | undefined;
  #lastReadId = 0;
  readonly #readCounts = new Map<number, number>();

  get groupId(): number | undefined {
    return this.#groupId;
  }

  get forum(): Forum | undefined {
    return this.#forum;
  }

  get threadPage(): ForumThreadPage | undefined {
    return this.#threadPage;
  }

  get openThread(): OpenThread | undefined {
    return this.#openThread;
  }

  get lastReadId(): number {
    return this.#lastReadId;
  }

  choose(groupId: number | undefined): void {
    this.#groupId = groupId;
    this.#forum = undefined;
    this.#threadPage = undefined;
    this.#openThread = undefined;
    this.#lastReadId = 0;
    this.#readCounts.clear();
    this.announce();
  }

  refuse(): void {
    this.choose(undefined);
    this.announce('refused');
  }

  describe(forum: Forum): void {
    if (forum.groupId !== this.#groupId) return;
    this.#forum = forum;
    this.announce();
  }

  listThreads(groupId: number, { pageNumber, threads }: ForumThreadPage): void {
    if (groupId !== this.#groupId) return;
    this.#threadPage = { pageNumber, threads: threads.map(this.#countUnread) };
    this.announce();
  }

  enterThread(thread: ForumThread): void {
    this.#openThread = { thread, firstUnreadPosition: countRead(thread), page: undefined };
    this.announce();
  }

  leaveThread(): void {
    this.#openThread = undefined;
    if (this.#threadPage) {
      this.#threadPage = { ...this.#threadPage, threads: this.#threadPage.threads.map(this.#countUnread) };
    }
    this.announce();
  }

  changeThread(groupId: number, changed: ForumThread): void {
    if (groupId !== this.#groupId || !this.#threadPage) return;
    const threads = this.#threadPage.threads.map((thread) =>
      thread.id === changed.id ? this.#countUnread(changed) : thread,
    );
    this.#threadPage = { ...this.#threadPage, threads };
    this.announce();
  }

  showMessages(threadId: number, page: ForumMessagePage): void {
    const open = this.#openThread;
    const last = page.messages.at(-1);
    if (open?.thread.id !== threadId || !last) return;
    const thread = { ...open.thread, messageCount: Math.max(open.thread.messageCount, last.position + 1) };
    this.#openThread = { thread, page, firstUnreadPosition: this.#readCounts.get(threadId) ?? countRead(open.thread) };
    this.markRead(threadId, last.position + 1, last.id);
    this.announce();
  }

  changeMessage(threadId: number, changed: ForumMessage): void {
    const open = this.#openThread;
    if (open?.thread.id !== threadId || !open.page) return;
    const messages = open.page.messages.map((message) => (message.id === changed.id ? changed : message));
    this.#openThread = { ...open, page: { ...open.page, messages } };
    this.announce();
  }

  markRead(threadId: number, messageCount: number, messageId: number): void {
    this.#readCounts.set(threadId, Math.max(this.#readCounts.get(threadId) ?? 0, messageCount));
    this.#lastReadId = Math.max(this.#lastReadId, messageId);
  }

  readonly #countUnread = (thread: ForumThread): ForumThread => {
    const readCount = this.#readCounts.get(thread.id);
    return readCount === undefined ? thread : { ...thread, unreadCount: Math.max(0, thread.messageCount - readCount) };
  };
}
