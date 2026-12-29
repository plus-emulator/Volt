import type { Forum, ForumMessage, ForumThread, ForumThreadPage } from './forum.ts';

export interface OpenThread {
  readonly thread: ForumThread;
  readonly firstUnreadPosition: number;
  readonly messages: ReadonlyMap<number, ForumMessage>;
}

export class OpenForum {
  #groupId: number | undefined;
  #forum: Forum | undefined;
  #threadPage: ForumThreadPage | undefined;
  #openThread: OpenThread | undefined;
  readonly #askedPages = new Set<number>();
  readonly #listeners = new Set<() => void>();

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

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  choose(groupId: number | undefined): void {
    this.#groupId = groupId;
    this.#forum = undefined;
    this.#threadPage = undefined;
    this.#showThread(undefined);
  }

  describe(forum: Forum): void {
    if (forum.groupId !== this.#groupId) return;
    this.#forum = forum;
    this.#announce();
  }

  listThreads(groupId: number, threadPage: ForumThreadPage): void {
    if (groupId !== this.#groupId) return;
    this.#threadPage = threadPage;
    this.#announce();
  }

  readonly enterThread = (thread: ForumThread): void => {
    this.#askedPages.clear();
    this.#showThread({ thread, firstUnreadPosition: thread.messageCount - thread.unreadCount, messages: new Map() });
  };

  readonly leaveThread = (): void => this.#showThread(undefined);

  changeThread(groupId: number, changed: ForumThread): void {
    if (groupId !== this.#groupId) return;
    if (this.#openThread?.thread.id === changed.id) this.#openThread = { ...this.#openThread, thread: changed };
    if (this.#threadPage) {
      const threads = this.#threadPage.threads.map((thread) => (thread.id === changed.id ? changed : thread));
      this.#threadPage = { ...this.#threadPage, threads };
    }
    this.#announce();
  }

  askPage(pageNumber: number): boolean {
    const isNew = !this.#askedPages.has(pageNumber);
    this.#askedPages.add(pageNumber);
    return isNew;
  }

  addMessages(threadId: number, messages: readonly ForumMessage[]): void {
    const open = this.#openThread;
    if (open?.thread.id !== threadId) return;
    const added = messages.map((message) => [message.position, message] as const);
    this.#showThread({ ...open, messages: new Map([...open.messages, ...added]) });
  }

  addReply(threadId: number, reply: ForumMessage): void {
    const open = this.#openThread;
    if (open?.thread.id !== threadId) return;
    this.#askedPages.clear();
    this.#openThread = { ...open, thread: { ...open.thread, messageCount: reply.position + 1 } };
    this.addMessages(threadId, [reply]);
  }

  #showThread(openThread: OpenThread | undefined): void {
    this.#openThread = openThread;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
