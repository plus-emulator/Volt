import type { Room } from './room.ts';
import type { RoomVisit } from './room-change.ts';
import { Subscribable } from './subscribable.ts';

const LONGEST_TRAIL = 20;

export interface VisitedRoom {
  readonly id: number;
  readonly name: string;
}

export class RoomTrail extends Subscribable {
  #visits: readonly VisitedRoom[] = [];
  #place = -1;
  #visitedRooms: readonly VisitedRoom[] = [];

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'visit' && room.visit.phase === 'inside') this.#visit(room.visit);
    });
  }

  get previousId(): number | undefined {
    return this.#visits[this.#place - 1]?.id;
  }

  get nextId(): number | undefined {
    return this.#visits[this.#place + 1]?.id;
  }

  get visitedRooms(): readonly VisitedRoom[] {
    return this.#visitedRooms;
  }

  #visit({ details, roomId }: RoomVisit): void {
    if (roomId !== this.#visits[this.#place]?.id) this.#moveTo(roomId);
    if (details) this.#rename(roomId, details.name);
    this.#visitedRooms = this.#visits.filter(
      ({ id, name }, place) => name !== '' && this.#visits.findLastIndex((visit) => visit.id === id) === place,
    );
    this.announce();
  }

  #moveTo(roomId: number): void {
    if (roomId === this.previousId) this.#place -= 1;
    else if (roomId === this.nextId) this.#place += 1;
    else {
      const earlierVisits = this.#visits.slice(0, Math.max(this.#place, 0));
      const laterVisits = this.#visits.slice(earlierVisits.length).toReversed();
      this.#visits = [...earlierVisits, ...laterVisits, { id: roomId, name: '' }].slice(-LONGEST_TRAIL);
      this.#place = this.#visits.length - 1;
    }
  }

  #rename(roomId: number, name: string): void {
    this.#visits = this.#visits.map((visit) =>
      visit.id === roomId && visit.name !== name ? { ...visit, name } : visit,
    );
  }
}
