import type { PluginApi } from '@volt/plugin-api';

const MINUTE_MILLISECONDS = 61_000;
const SHARE_FOR_REPEATS = 2 / 3;

export class AskPace {
  readonly #wait: PluginApi['wait'];
  readonly #onRoom: () => void;
  #mostInMinute = 0;
  #askedCount = 0;

  constructor(wait: PluginApi['wait'], onRoom: () => void) {
    this.#wait = wait;
    this.#onRoom = onRoom;
  }

  limit(textsPerMinute: number): void {
    this.#mostInMinute = textsPerMinute;
  }

  countRoom(isRepeat: boolean): number {
    if (this.#mostInMinute === 0) return Number.POSITIVE_INFINITY;
    const most = isRepeat ? Math.max(1, Math.floor(this.#mostInMinute * SHARE_FOR_REPEATS)) : this.#mostInMinute;
    return Math.max(0, most - this.#askedCount);
  }

  take(count: number): void {
    this.#askedCount += count;
    this.#wait(MINUTE_MILLISECONDS, () => {
      this.#askedCount -= count;
      this.#onRoom();
    });
  }
}
