import type { RoomCategory, RoomListing } from './navigator.ts';

export type PromotableRoom = Pick<RoomListing, 'id' | 'name'>;

export interface NewRoomEvent {
  readonly pageId: number;
  readonly offerId: number;
  readonly roomId: number;
  readonly categoryId: number;
  readonly name: string;
  readonly text: string;
}

export const SHORTEST_EVENT_NAME = 5;
export const LONGEST_EVENT_NAME = 25;
export const LONGEST_EVENT_TEXT = 100;

export class RoomEvents {
  #rooms: readonly PromotableRoom[] | undefined;
  #categories: readonly RoomCategory[] = [];
  readonly #listeners = new Set<() => void>();

  get rooms(): readonly PromotableRoom[] | undefined {
    return this.#rooms;
  }

  get categories(): readonly RoomCategory[] {
    return this.#categories;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  listRooms(rooms: readonly PromotableRoom[]): void {
    this.#rooms = rooms;
    this.#announce();
  }

  listCategories(categories: readonly RoomCategory[]): void {
    this.#categories = categories;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
