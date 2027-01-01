import type { RoomCategory } from './navigator.ts';
import type { RoomListing } from './room-listing.ts';
import { Subscribable } from './subscribable.ts';

export type PromotableRoom = Pick<RoomListing, 'id' | 'name'>;

export interface EventTexts {
  readonly name: string;
  readonly text: string;
}

export interface RunningEvent extends EventTexts {
  readonly categoryId: number;
}

export interface ExtendedEvent extends RunningEvent {
  readonly room: PromotableRoom;
}

export interface NewRoomEvent extends RunningEvent {
  readonly pageId: number;
  readonly offerId: number;
  readonly roomId: number;
  readonly isExtending: boolean;
}

export const SHORTEST_EVENT_NAME = 5;
export const LONGEST_EVENT_NAME = 25;
export const LONGEST_EVENT_TEXT = 100;

export const canNameEvent = (name: string): boolean => name.trim().length >= SHORTEST_EVENT_NAME;

export class RoomEvents extends Subscribable {
  #running: RunningEvent | undefined;
  #extended: ExtendedEvent | undefined;
  #rooms: readonly PromotableRoom[] | undefined;
  #categories: readonly RoomCategory[] = [];

  get running(): RunningEvent | undefined {
    return this.#running;
  }

  get extended(): ExtendedEvent | undefined {
    return this.#extended;
  }

  get rooms(): readonly PromotableRoom[] | undefined {
    return this.#rooms;
  }

  get categories(): readonly RoomCategory[] {
    return this.#categories;
  }

  describeRunning(running: RunningEvent | undefined): void {
    this.#running = running;
    this.announce();
  }

  extend(extended: ExtendedEvent | undefined): void {
    this.#extended = extended;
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
