import type { PluginApi } from '@volt/plugin-api';
import { tellType } from './generated/messages.ts';

const REPEAT_MILLISECONDS = 4000;
const IDLE_MILLISECONDS = 8000;

export class TypingReporter {
  readonly #hotel: PluginApi;
  readonly #friendId: number;
  #reportedAt: number | undefined;
  #stopIdleTimer: (() => void) | undefined;

  constructor(hotel: PluginApi, friendId: number) {
    this.#hotel = hotel;
    this.#friendId = friendId;
  }

  type(): void {
    this.#stopIdleTimer?.();
    this.#stopIdleTimer = this.#hotel.wait(IDLE_MILLISECONDS, () => this.stop());
    const now = performance.now();
    if (this.#reportedAt !== undefined && now - this.#reportedAt < REPEAT_MILLISECONDS) return;
    this.#reportedAt = now;
    this.#report(true);
  }

  stop(): void {
    this.#stopIdleTimer?.();
    if (this.#reportedAt === undefined) return;
    this.#reportedAt = undefined;
    this.#report(false);
  }

  #report(isTyping: boolean): void {
    this.#hotel.messages.send(tellType({ friend: this.#friendId, typing: isTyping }));
  }
}
