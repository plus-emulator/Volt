import type { Navigator, NewRoom, Player, RoomSearch, RoomTrail } from '@volt/world';
import type { Accessor } from 'solid-js';

interface NavigatorChoices {
  readonly requestChoices: () => void;
  readonly saveSearch: (search: RoomSearch) => void;
  readonly forgetSearch: (searchId: number) => void;
  readonly foldSection: (code: string, isFolded: boolean) => void;
  readonly showPictures: (code: string, hasPictures: boolean) => void;
}

export interface NavigatorControls {
  readonly choices: NavigatorChoices;
  readonly navigator: Navigator;
  readonly player: Player;
  readonly trail: RoomTrail;
  readonly search: Accessor<RoomSearch>;
  readonly changeSearch: (search: RoomSearch) => void;
  readonly browseRoomsOf: (ownerName: string) => void;
  readonly searchRooms: (search: RoomSearch) => void;
  readonly enterRoom: (roomId: number, password?: string) => void;
  readonly answerDoorbell: (playerName: string, isWelcome: boolean) => void;
  readonly leaveRoom: () => void;
  readonly prepareRoom: () => void;
  readonly createRoom: (room: NewRoom) => void;
  readonly changeFavourite: (roomId: number, isFavourite: boolean) => void;
  readonly chooseHomeRoom: (roomId: number) => void;
  readonly locateModelImage: (modelName: string) => string;
}
