import type { RoomCategory } from './navigator.ts';
import type { RoomListing } from './room-listing.ts';
import { Subscribable } from './subscribable.ts';

export type PromotableRoom = Pick<RoomListing, 'id' | 'name'>;

export interface EventTexts {
  readonly name: string;
  readonly text: string;
}

export interface NewRoomEvent extends EventTexts {
  readonly pageId: number;
  readonly offerId: number;
  readonly roomId: number;
  readonly categoryId: number;
}

export const SHORTEST_EVENT_NAME = 5;
export const LONGEST_EVENT_NAME = 25;
export const LONGEST_EVENT_TEXT = 100;

export const canNameEvent = (name: string): boolean => name.trim().length >= SHORTEST_EVENT_NAME;

export class RoomEvents extends Subscribable {
  #running: EventTexts | undefined;
  #rooms: readonly PromotableRoom[] | undefined;
  #categories: readonly RoomCategory[] = [];

  get running(): EventTexts | undefined {
    return this.#running;
  }

  get rooms(): readonly PromotableRoom[] | undefined {
    return this.#rooms;
  }

  get categories(): readonly RoomCategory[] {
    return this.#categories;
  }

  describeRunning(running: EventTexts | undefined): void {
    this.#running = running;
    this.announce();
  }

  listRooms(rooms: readonly PromotableRoom[]): void {
    this.#rooms = rooms;
    this.announce();
  }

  listCategories(categories: readonly RoomCategory[]): void {
    this.#categories = categories;
    this.announce();
  }
}
