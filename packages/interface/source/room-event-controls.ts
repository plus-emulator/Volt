import type { NewRoomEvent, RoomEvents } from '@volt/world';

export interface RoomEventControls {
  readonly roomEvents: RoomEvents;
  readonly commands: {
    readonly requestRooms: () => void;
    readonly requestCategories: () => void;
    readonly buy: (event: NewRoomEvent) => void;
  };
}
