import type { Room } from './room.ts';
import type { RoomVisit } from './room-change.ts';
import { Subscribable } from './subscribable.ts';

export interface VisitedRoom {
  readonly id: number;
  readonly name: string;
}

export class RoomTrail extends Subscribable {
  #roomIds: readonly number[] = [];
  #place = -1;
  #visitedRooms: readonly VisitedRoom[] = [];

  constructor(room: Room) {
    super();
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

  #visit(roomId: number): void {
    if (roomId === this.#roomIds[this.#place]) return;
    if (roomId === this.previousId) this.#place -= 1;
    else {
      if (roomId !== this.nextId) this.#roomIds = [...this.#roomIds.slice(0, this.#place + 1), roomId];
      this.#place += 1;
    }
    this.announce();
  }

  #remember({ details, roomId }: RoomVisit): void {
    if (!details) return;
    this.#visitedRooms = [{ id: roomId, name: details.name }, ...this.#visitedRooms.filter(({ id }) => id !== roomId)];
    this.announce();
  }
}
