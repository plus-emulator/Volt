import type { Navigator, NewRoom, Player, RoomSearch } from '@volt/world';
import type { Accessor } from 'solid-js';

export interface NavigatorControls {
  readonly navigator: Navigator;
  readonly player: Player;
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
