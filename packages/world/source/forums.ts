import type { ForumPage } from './forum.ts';
import { Subscribable } from './subscribable.ts';

const POST_PAUSE_MILLISECONDS = 30_000;

export class Forums extends Subscribable {
  #isOpen = false;
  #page: ForumPage | undefined;
  #unreadCount = 0;
  #nextPostAt = 0;

  get isOpen(): boolean {
    return this.#isOpen;
  }

  get page(): ForumPage | undefined {
    return this.#page;
  }

  get unreadCount(): number {
    return this.#unreadCount;
  }

  get nextPostAt(): number {
    return this.#nextPostAt;
  }

  open(): void {
    this.#isOpen = true;
    this.announce();
  }

  close(): void {
    this.#isOpen = false;
    this.#page = undefined;
    this.announce();
  }

  showPage(page: ForumPage): void {
    this.#page = page;
    this.announce();
  }

  countUnread(unreadCount: number): void {
    this.#unreadCount = unreadCount;
    this.announce();
  }

  pausePosting(): void {
    this.#nextPostAt = Date.now() + POST_PAUSE_MILLISECONDS;
    this.announce();
  }
}
