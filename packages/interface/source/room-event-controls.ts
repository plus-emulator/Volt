import type { EventTexts, NewRoomEvent, RoomEvents } from '@volt/world';

export interface RoomEventControls {
  readonly roomEvents: RoomEvents;
  readonly commands: {
    readonly requestRooms: () => void;
    readonly requestCategories: () => void;
    readonly edit: (roomId: number, texts: EventTexts) => void;
    readonly buy: (event: NewRoomEvent) => void;
  };
}
