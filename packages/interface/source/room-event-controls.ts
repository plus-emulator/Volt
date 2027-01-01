import type { EventTexts, NewRoomEvent, PromotableRoom, RoomEvents, RunningEvent } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

export interface ExtendedEvent extends RunningEvent {
  readonly room: PromotableRoom;
}

interface EventExtension {
  readonly extended: Accessor<ExtendedEvent | undefined>;
  readonly extend: (event: ExtendedEvent | undefined) => void;
}

export interface RoomEventControls {
  readonly roomEvents: RoomEvents;
  readonly extension: EventExtension;
  readonly commands: {
    readonly requestRooms: () => void;
    readonly requestCategories: () => void;
    readonly edit: (roomId: number, texts: EventTexts) => void;
    readonly buy: (event: NewRoomEvent) => void;
  };
}

export const createEventExtension = (): EventExtension => {
  const [extended, extend] = createSignal<ExtendedEvent | undefined>(undefined, { ownedWrite: true });
  return { extended, extend };
};
