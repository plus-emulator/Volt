import type { RoomListing as ListingEntry } from '@volt/protocol';
import type { Navigator, RoomListing } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { ACCESS_BY_NUMBER } from './room-policy-numbers.ts';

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
  roomModelsListed: (navigator, { models }) => navigator.listModels(models),
  roomCategoriesListed: (navigator, { categories }) =>
    navigator.listCategories(categories.filter(({ canChoose }) => canChoose)),
  ownRoomLimitDescribed: (navigator, { most, refusal }) => navigator.limitOwnRooms({ most, isReached: refusal !== 0 }),
  favouritesListed: (navigator, { roomIds }) => navigator.listFavourites(roomIds),
  favouriteChanged: (navigator, { isFavourite, roomId }) => navigator.changeFavourite(roomId, isFavourite),
  homeRoomChosen: (navigator, { homeRoomId }) => navigator.chooseHomeRoom(homeRoomId),
};

export const applyNavigatorPacket = <Kind extends keyof PacketByKind>(
  navigator: Navigator,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => NAVIGATOR_PACKET_APPLIERS[kind]?.(navigator, packet, performance.now());
