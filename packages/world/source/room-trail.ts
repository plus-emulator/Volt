import type { Room } from './room.ts';

export class RoomTrail {
  #roomIds: readonly number[] = [];
  #place = -1;
  readonly #listeners = new Set<() => void>();

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind === 'visit' && room.visit.phase === 'inside') this.#visit(room.visit.roomId);
    });
  }

  get previousId(): number | undefined {
    return this.#roomIds[this.#place - 1];
  }

  get nextId(): number | undefined {
    return this.#roomIds[this.#place + 1];
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #visit(roomId: number): void {
    if (roomId === this.#roomIds[this.#place]) return;
    if (roomId === this.previousId) this.#place -= 1;
    else {
      if (roomId !== this.nextId) this.#roomIds = [...this.#roomIds.slice(0, this.#place + 1), roomId];
      this.#place += 1;
    }
    for (const listener of this.#listeners) listener();
  }
}
