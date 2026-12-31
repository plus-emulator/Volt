import type { Navigator, NavigatorWindow, NewRoom, Player, RoomListing, RoomSearch, RoomTrail } from '@volt/world';
import type { Contributions } from './contributions.ts';
import type { GroupControls } from './group-controls.ts';

interface NavigatorChoices {
  readonly rememberWindow: (window: NavigatorWindow) => void;
  readonly saveSearch: (search: RoomSearch) => void;
  readonly forgetSearch: (searchId: number) => void;
  readonly foldSection: (code: string, isFolded: boolean) => void;
  readonly showPictures: (code: string, hasPictures: boolean) => void;
}

export interface NavigatorControls {
  readonly buttons: Contributions['buttons']['roomListing'];
  readonly choices: NavigatorChoices;
  readonly navigator: Navigator;
  readonly player: Player;
  readonly trail: RoomTrail;
  readonly groups: GroupControls;
  readonly browseRooms: (query: string) => void;
  readonly browseOwnRooms: () => void;
  readonly describeRoom: (roomId: number) => void;
  readonly openProfile: (accountId: number) => void;
  readonly openEventShop: () => void;
  readonly openClub: () => void;
  readonly openHelpPage: ((page: string) => void) | undefined;
  readonly openSettings: (listing: RoomListing) => void;
  readonly reportRoom: (listing: RoomListing) => void;
  readonly searchRooms: (search: RoomSearch) => void;
  readonly enterRoom: (roomId: number, password?: string) => void;
  readonly enterRandomRoom: () => void;
  readonly answerDoorbell: (playerName: string, isWelcome: boolean) => void;
  readonly leaveRoom: () => void;
  readonly leaveDoor: () => void;
  readonly forgetRefusal: () => void;
  readonly startCreating: () => void;
  readonly createRoom: (room: NewRoom) => void;
  readonly changeFavourite: (roomId: number, isFavourite: boolean) => void;
  readonly chooseHomeRoom: (roomId: number) => void;
  readonly locatePicture: (path: string) => string;
  readonly locateModelImage: (modelName: string) => string;
}
