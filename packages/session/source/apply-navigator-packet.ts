import type { RoomListing as ListingEntry } from '@volt/protocol';
import type { Navigator, RoomListing } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const ACCESS_BY_NUMBER = ['open', 'doorbell', 'password', 'hidden'] as const;

const readRoomListing = (entry: ListingEntry): RoomListing => {
  const { access, capacity, description, id, name, ownerName, playerCount } = entry;
  return { id, name, ownerName, description, access: ACCESS_BY_NUMBER[access] ?? 'open', playerCount, capacity };
};

const NAVIGATOR_PACKET_APPLIERS: PacketAppliers<Navigator> = {
  roomsFound: (navigator, { category, query, sections }) =>
    navigator.receive({
      category,
      query,
      sections: sections.map(({ code, rooms, title }) => ({ code, title, rooms: rooms.map(readRoomListing) })),
    }),
};

export const applyNavigatorPacket = <Kind extends keyof PacketByKind>(
  navigator: Navigator,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => NAVIGATOR_PACKET_APPLIERS[kind]?.(navigator, packet, performance.now());
