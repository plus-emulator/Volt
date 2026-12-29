import type { Room } from './room.ts';
import type { RoomVisit } from './room-change.ts';

export interface VisitedRoom {
  readonly id: number;
  readonly name: string;
}

export class RoomTrail {
  #roomIds: readonly number[] = [];
  #place = -1;
  #visitedRooms: readonly VisitedRoom[] = [];
  readonly #listeners = new Set<() => void>();

  constructor(room: Room) {
    room.subscribe(({ kind }) => {
      if (kind === 'visit' && room.visit.phase === 'inside') {
        this.#visit(room.visit.roomId);
        this.#remember(room.visit);
      }
    });
  }

  get previousId(): number | undefined {
    return this.#roomIds[this.#place - 1];
  }

  get nextId(): number | undefined {
    return this.#roomIds[this.#place + 1];
  }

  get visitedRooms(): readonly VisitedRoom[] {
    return this.#visitedRooms;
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
    this.#announce();
  }

  #remember({ roomId, roomName }: RoomVisit): void {
    if (roomName === '') return;
    this.#visitedRooms = [{ id: roomId, name: roomName }, ...this.#visitedRooms.filter(({ id }) => id !== roomId)];
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
