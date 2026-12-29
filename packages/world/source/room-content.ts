import type { Room } from './room.ts';

export class RoomContent<Content extends object> {
  #content: Partial<Content> = {};
  readonly #listeners = new Set<() => void>();

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.#replace({});
    });
  }

  get content(): Partial<Content> {
    return this.#content;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  show(change: Partial<Content>): void {
    this.#replace({ ...this.#content, ...change });
  }

  #replace(content: Partial<Content>): void {
    this.#content = content;
    for (const listener of this.#listeners) listener();
  }
}
