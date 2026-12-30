import type { RoomGroup } from './group.ts';
import type { EventTexts } from './room-events.ts';
import type { RoomPolicies } from './room-change.ts';
import { Subscribable } from './subscribable.ts';

export interface RoomSearch {
  readonly category: string;
  readonly query: string;
}

export interface SavedSearch extends RoomSearch {
  readonly id: number;
}

interface ListedEvent extends EventTexts {
  readonly minutesLeft: number;
}

export interface RoomListing {
  readonly id: number;
  readonly name: string;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly description: string;
  readonly access: 'open' | 'doorbell' | 'password' | 'hidden';
  readonly playerCount: number;
  readonly capacity: number;
  readonly rating: number;
  readonly tags: readonly string[];
  readonly trade: RoomPolicies['trade'];
  readonly picturePath: string | undefined;
  readonly group: RoomGroup | undefined;
  readonly event: ListedEvent | undefined;
}

export type SectionExtent = 'complete' | 'shortened' | 'expanded';

export interface RoomSection {
  readonly code: string;
  readonly title: string;
  readonly extent: SectionExtent;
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

export interface NavigatorWindow {
  readonly x: number;
  readonly y: number;
  readonly height: number;
  readonly isPaneOpen: boolean;
}

export type NavigatorRefusal = 'roomLimit' | 'favouritesFull';

export interface FoundRooms extends RoomSearch {
  readonly sections: readonly RoomSection[];
}

export const EVERY_ROOM: RoomSearch = { category: 'hotel_view', query: '' };
export const OWN_ROOMS: RoomSearch = { category: 'myworld_view', query: '' };

const MOST_FAVOURITES = 30;
const FIRST_WINDOW: NavigatorWindow = { x: 68, y: 42, height: 628, isPaneOpen: false };

export class Navigator extends Subscribable {
  #search = EVERY_ROOM;
  #window = FIRST_WINDOW;
  #refusal: NavigatorRefusal | undefined;
  #isAskingToCreate = false;
  #isCreating = false;
  #editedRoom: RoomListing | undefined;
  #lockedRoom: RoomListing | undefined;
  #askedRoomId = 0;
  #describedRoom: RoomListing | undefined;
  #widerSearch = EVERY_ROOM;
  #foundRooms: FoundRooms | undefined;
  #models: readonly RoomModel[] = [];
  #categories: readonly RoomCategory[] = [];
  #ownRoomLimit: OwnRoomLimit | undefined;
  #favouriteIds: ReadonlySet<number> = new Set();
  #homeRoomId = 0;
  #savedSearches: readonly SavedSearch[] = [];
  #foldedSections: ReadonlySet<string> = new Set();

  get search(): RoomSearch {
    return this.#search;
  }

  get window(): NavigatorWindow {
    return this.#window;
  }

  get refusal(): NavigatorRefusal | undefined {
    return this.#refusal;
  }

  get hasMostFavourites(): boolean {
    return this.#favouriteIds.size >= MOST_FAVOURITES;
  }

  get isCreating(): boolean {
    return this.#isCreating;
  }

  get editedRoom(): RoomListing | undefined {
    return this.#editedRoom;
  }

  get lockedRoom(): RoomListing | undefined {
    return this.#lockedRoom;
  }

  get describedRoom(): RoomListing | undefined {
    return this.#describedRoom;
  }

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

  get savedSearches(): readonly SavedSearch[] {
    return this.#savedSearches;
  }

  get foldedSections(): ReadonlySet<string> {
    return this.#foldedSections;
  }

  readonly changeSearch = (search: RoomSearch): void => {
    this.#search = search;
    this.#isAskingToCreate = false;
    this.#isCreating = false;
    this.#editedRoom = undefined;
    this.announce();
  };

  rememberWindow(window: NavigatorWindow): void {
    this.#window = window;
    this.announce();
  }

  refuse(refusal: NavigatorRefusal): void {
    this.#refusal = refusal;
    this.announce();
  }

  readonly forgetRefusal = (): void => {
    this.#refusal = undefined;
    this.announce();
  };

  askToCreate(): void {
    this.#isAskingToCreate = true;
  }

  readonly stopCreating = (): void => {
    this.#isAskingToCreate = false;
    this.#isCreating = false;
    this.announce();
  };

  readonly edit = (room: RoomListing | undefined): void => {
    this.#editedRoom = room;
    this.announce();
  };

  stopAtDoor(room: RoomListing | undefined): void {
    this.#lockedRoom = room;
    this.announce();
  }

  askAbout(roomId: number): void {
    this.#askedRoomId = roomId;
  }

  describeRoom(room: RoomListing): void {
    if (room.id !== this.#askedRoomId) return;
    this.#describedRoom = room;
    this.announce();
  }

  findListing(roomId: number): RoomListing | undefined {
    return this.#foundRooms?.sections.flatMap(({ rooms }) => rooms).find(({ id }) => id === roomId);
  }

  readonly expandSection = (category: string): void => {
    this.#widerSearch = this.#search;
    this.changeSearch({ ...this.#search, category });
  };

  readonly leaveSection = (): void => this.changeSearch(this.#widerSearch);

  receive(foundRooms: FoundRooms): void {
    this.#foundRooms = foundRooms;
    this.announce();
  }

  listModels(models: readonly RoomModel[]): void {
    this.#models = models.toSorted((one, other) => one.requiredClubLevel - other.requiredClubLevel);
    this.announce();
  }

  listCategories(categories: readonly RoomCategory[]): void {
    this.#categories = categories;
    this.announce();
  }

  limitOwnRooms(ownRoomLimit: OwnRoomLimit): void {
    this.#ownRoomLimit = ownRoomLimit;
    this.#isCreating = this.#isAskingToCreate && !ownRoomLimit.isReached;
    if (ownRoomLimit.isReached) this.#refusal = 'roomLimit';
    this.announce();
  }

  listFavourites(roomIds: readonly number[]): void {
    this.#favouriteIds = new Set(roomIds);
    this.announce();
  }

  changeFavourite(roomId: number, isFavourite: boolean): void {
    const others = [...this.#favouriteIds].filter((id) => id !== roomId);
    this.listFavourites(isFavourite ? [...others, roomId] : others);
  }

  chooseHomeRoom(roomId: number): void {
    this.#homeRoomId = roomId;
    this.announce();
  }

  listSavedSearches(savedSearches: readonly SavedSearch[]): void {
    this.#savedSearches = savedSearches;
    this.announce();
  }

  listFoldedSections(codes: Iterable<string>): void {
    this.#foldedSections = new Set(codes);
    this.announce();
  }

  foldSection(code: string, isFolded: boolean): void {
    const section = new Set([code]);
    this.listFoldedSections(isFolded ? this.#foldedSections.union(section) : this.#foldedSections.difference(section));
  }

  showPictures(code: string, hasPictures: boolean): void {
    if (!this.#foundRooms) return;
    const sections = this.#foundRooms.sections.map((section) =>
      section.code === code ? { ...section, hasPictures } : section,
    );
    this.receive({ ...this.#foundRooms, sections });
  }
}
