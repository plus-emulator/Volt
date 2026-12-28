import type { Navigator, RoomSearch } from '@volt/world';

export interface NavigatorControls {
  readonly navigator: Navigator;
  readonly searchRooms: (search: RoomSearch) => void;
  readonly enterRoom: (roomId: number, password?: string) => void;
  readonly leaveRoom: () => void;
}
