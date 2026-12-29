import type { RoomEvents } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const NO_EVENT = -1;

export const applyRoomEventsPacket = createApplier<RoomEvents>({
  roomEventDescribed: (roomEvents, { eventId, name, text }) =>
    roomEvents.describeRunning(eventId === NO_EVENT ? undefined : { name, text }),
  promotableRoomsListed: (roomEvents, { rooms }) =>
    roomEvents.listRooms(rooms.filter(({ isUnavailable }) => !isUnavailable)),
  eventCategoriesListed: (roomEvents, { categories }) =>
    roomEvents.listCategories(categories.filter(({ canChoose }) => canChoose)),
});
