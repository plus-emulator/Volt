import {
  EVERY_ROOM,
  type Navigator,
  type NavigatorWindow,
  type NewRoom,
  type Player,
  type RoomListing,
  type RoomSearch,
  type RoomTrail,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { Contributions } from './contributions.ts';
import type { GroupControls } from './group-controls.ts';

interface NavigatorCommands {
  readonly describeRoom: (roomId: number) => void;
  readonly searchRooms: (search: RoomSearch) => void;
  readonly enterRandomRoom: () => void;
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
}

export interface NavigatorControls {
  readonly buttons: Contributions['buttons']['roomListing'];
  readonly browsing: RoomBrowsing;
  readonly commands: NavigatorCommands;
  readonly navigator: Navigator;
  readonly player: Player;
  readonly trail: RoomTrail;
  readonly groups: GroupControls;
  readonly openProfile: (accountId: number) => void;
  readonly openEventShop: () => void;
  readonly openClub: () => void;
  readonly openHelpPage: ((page: string) => void) | undefined;
  readonly openSettings: (listing: RoomListing) => void;
  readonly reportRoom: (listing: RoomListing) => void;
  readonly enterRoom: (roomId: number, password?: string) => void;
  readonly answerDoorbell: (playerName: string, isWelcome: boolean) => void;
  readonly leaveRoom: () => void;
  readonly leaveDoor: () => void;
  readonly forgetRefusal: () => void;
  readonly changeFavourite: (roomId: number, isFavourite: boolean) => void;
  readonly locatePicture: (path: string) => string;
  readonly locateModelImage: (modelName: string) => string;
}

export const createRoomBrowsing = (openNavigator: () => void): RoomBrowsing => {
  const [search, changeSearch] = createSignal(EVERY_ROOM);
  const [editedRoom, edit] = createSignal<RoomListing | undefined>(undefined, { ownedWrite: true });
  let widerSearch = EVERY_ROOM;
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
  };
};
