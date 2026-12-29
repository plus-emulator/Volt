import type { RoomEvents } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const ROOM_EVENTS_PACKET_APPLIERS: PacketAppliers<RoomEvents> = {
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
