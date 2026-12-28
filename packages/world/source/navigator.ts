export interface RoomSearch {
  readonly category: string;
  readonly query: string;
}

export interface RoomListing {
  readonly id: number;
  readonly name: string;
  readonly ownerName: string;
  readonly description: string;
  readonly access: 'open' | 'doorbell' | 'password' | 'hidden';
  readonly playerCount: number;
  readonly capacity: number;
}

export interface RoomSection {
  readonly code: string;
  readonly title: string;
  readonly rooms: readonly RoomListing[];
}

export interface FoundRooms extends RoomSearch {
  readonly sections: readonly RoomSection[];
}

export class Navigator {
  #foundRooms: FoundRooms | undefined;
  readonly #listeners = new Set<() => void>();

  get foundRooms(): FoundRooms | undefined {
    return this.#foundRooms;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  receive(foundRooms: FoundRooms): void {
    this.#foundRooms = foundRooms;
    for (const listener of this.#listeners) listener();
  }
}
