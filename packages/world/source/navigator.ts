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
  readonly hasPictures: boolean;
  readonly rooms: readonly RoomListing[];
}

export interface RoomModel {
  readonly name: string;
  readonly tileCount: number;
  readonly requiredClubLevel: number;
}

export interface RoomCategory {
  readonly id: number;
  readonly name: string;
}

export interface OwnRoomLimit {
  readonly most: number;
  readonly isReached: boolean;
}

export interface FoundRooms extends RoomSearch {
  readonly sections: readonly RoomSection[];
}

export class Navigator {
  #foundRooms: FoundRooms | undefined;
  #models: readonly RoomModel[] = [];
  #categories: readonly RoomCategory[] = [];
  #ownRoomLimit: OwnRoomLimit | undefined;
  #favouriteIds: ReadonlySet<number> = new Set();
  #homeRoomId = 0;
  readonly #listeners = new Set<() => void>();

  get foundRooms(): FoundRooms | undefined {
    return this.#foundRooms;
  }

  get models(): readonly RoomModel[] {
    return this.#models;
  }

  get categories(): readonly RoomCategory[] {
    return this.#categories;
  }

  get ownRoomLimit(): OwnRoomLimit | undefined {
    return this.#ownRoomLimit;
  }

  get favouriteIds(): ReadonlySet<number> {
    return this.#favouriteIds;
  }

  get homeRoomId(): number {
    return this.#homeRoomId;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  receive(foundRooms: FoundRooms): void {
    this.#foundRooms = foundRooms;
    this.#announce();
  }

  listModels(models: readonly RoomModel[]): void {
    this.#models = models.toSorted((one, other) => one.requiredClubLevel - other.requiredClubLevel);
    this.#announce();
  }

  listCategories(categories: readonly RoomCategory[]): void {
    this.#categories = categories;
    this.#announce();
  }

  limitOwnRooms(ownRoomLimit: OwnRoomLimit): void {
    this.#ownRoomLimit = ownRoomLimit;
    this.#announce();
  }

  listFavourites(roomIds: readonly number[]): void {
    this.#favouriteIds = new Set(roomIds);
    this.#announce();
  }

  changeFavourite(roomId: number, isFavourite: boolean): void {
    const others = [...this.#favouriteIds].filter((id) => id !== roomId);
    this.listFavourites(isFavourite ? [...others, roomId] : others);
  }

  chooseHomeRoom(roomId: number): void {
    this.#homeRoomId = roomId;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
