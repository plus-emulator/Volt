import type { EventTexts, NewRoomEvent, Room, RoomEvents } from '@volt/world';

export interface RoomEventControls {
  readonly room: Room;
  readonly roomEvents: RoomEvents;
  readonly commands: {
    readonly requestRooms: () => void;
    readonly requestCategories: () => void;
    readonly edit: (roomId: number, texts: EventTexts) => void;
    readonly buy: (event: NewRoomEvent) => void;
  };
}
