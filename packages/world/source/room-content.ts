import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

export class RoomContent<Content extends object> extends Subscribable {
  #content: Partial<Content> = {};

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.#replace({});
    });
  }

  get content(): Partial<Content> {
    return this.#content;
  }

  show(change: Partial<Content>): void {
    this.#replace({ ...this.#content, ...change });
  }

  #replace(content: Partial<Content>): void {
    this.#content = content;
    this.announce();
  }
}
