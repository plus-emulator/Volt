import {
  EVERY_ROOM,
  type Navigator,
  type NavigatorWindow,
  type NewRoom,
  type Room,
  type RoomListing,
  type RoomQueue,
  type RoomSearch,
  type RoomTrail,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

type RoomSuggestion = 'random_friending_room' | 'predefined_noob_lobby';

interface NavigatorCommands {
  readonly describeRoom: (roomId: number) => void;
  readonly searchRooms: (search: RoomSearch) => void;
  readonly enterSuggestedRoom: (suggestion: RoomSuggestion) => void;
  readonly forgetRefusal: () => void;
  readonly changeQueue: (line: RoomQueue['line']) => void;
  readonly startCreating: () => void;
  readonly createRoom: (room: NewRoom) => void;
  readonly chooseHomeRoom: (roomId: number) => void;
  readonly rememberWindow: (window: NavigatorWindow) => void;
  readonly saveSearch: (search: RoomSearch) => void;
  readonly forgetSearch: (searchId: number) => void;
  readonly foldSection: (code: string, isFolded: boolean) => void;
  readonly showPictures: (code: string, hasPictures: boolean) => void;
}

export interface RoomBrowsing {
  readonly search: Accessor<RoomSearch>;
  readonly changeSearch: (search: RoomSearch) => void;
  readonly browse: (query: string, category?: string) => void;
  readonly expandSection: (category: string) => void;
  readonly leaveSection: () => void;
  readonly editedRoom: Accessor<RoomListing | undefined>;
  readonly edit: (room: RoomListing | undefined) => void;
  readonly lockedRoom: Accessor<RoomListing | undefined>;
  readonly stopAtDoor: (room: RoomListing | undefined) => void;
}

export interface NavigatorControls {
  readonly browsing: RoomBrowsing;
  readonly commands: NavigatorCommands;
  readonly navigator: Navigator;
  readonly trail: RoomTrail;
  readonly openSettings: (listing: RoomListing) => void;
  readonly reportRoom: (listing: RoomListing) => void;
  readonly enterRoom: (roomId: number, password?: string) => 'entering' | 'stoppedAtDoor';
  readonly leaveRoom: () => void;
  readonly changeFavourite: (roomId: number, isFavourite: boolean) => void;
}

export const createRoomBrowsing = (room: Room, openNavigator: () => void): RoomBrowsing => {
  const [search, changeSearch] = createSignal(EVERY_ROOM);
  const [editedRoom, edit] = createSignal<RoomListing | undefined>(undefined, { ownedWrite: true });
  const [lockedRoom, stopAtDoor] = createSignal<RoomListing>();
  let enteredId = 0;
  let widerSearch = EVERY_ROOM;
  room.subscribe(() => {
    const { phase, roomId } = room.visit;
    const isOnTheWay = phase !== 'outside' && phase !== 'inside';
    if (isOnTheWay && (roomId !== enteredId || roomId === lockedRoom()?.id)) stopAtDoor(undefined);
    enteredId = isOnTheWay ? roomId : 0;
  });
  return {
    search,
    changeSearch,
    browse: (query, category = EVERY_ROOM.category) => {
      changeSearch({ category, query });
      openNavigator();
    },
    expandSection: (category) => {
      widerSearch = search();
      changeSearch({ ...widerSearch, category });
    },
    leaveSection: () => changeSearch(widerSearch),
    editedRoom,
    edit,
    lockedRoom,
    stopAtDoor,
  };
};
