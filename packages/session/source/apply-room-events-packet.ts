import type { RoomEvents } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const NO_EVENT = -1;

const ROOM_EVENTS_PACKET_APPLIERS: PacketAppliers<RoomEvents> = {
  roomEventDescribed: (roomEvents, { eventId, name, text }) =>
    roomEvents.describeRunning(eventId === NO_EVENT ? undefined : { name, text }),
  promotableRoomsListed: (roomEvents, { rooms }) =>
    roomEvents.listRooms(rooms.filter(({ isUnavailable }) => !isUnavailable)),
  eventCategoriesListed: (roomEvents, { categories }) =>
    roomEvents.listCategories(categories.filter(({ canChoose }) => canChoose)),
};

export const applyRoomEventsPacket = <Kind extends keyof PacketByKind>(
  roomEvents: RoomEvents,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => ROOM_EVENTS_PACKET_APPLIERS[kind]?.(roomEvents, packet, performance.now());
