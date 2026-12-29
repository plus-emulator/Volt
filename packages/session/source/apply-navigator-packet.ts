import type { RoomListing as ListingEntry } from '@volt/protocol';
import type { Navigator, RoomListing, SectionExtent } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { ACCESS_BY_NUMBER, TRADE_POLICIES } from './room-policy-numbers.ts';

export const PICTURE_VIEW = 1;

const SECTION_EXTENTS: readonly SectionExtent[] = ['complete', 'shortened', 'expanded'];

const readRoomListing = ({
  access,
  pictureName,
  promotion,
  score,
  tradePolicy,
  ...details
}: ListingEntry): RoomListing => ({
  ...details,
  access: ACCESS_BY_NUMBER[access] ?? 'open',
  rating: score,
  trade: TRADE_POLICIES[tradePolicy] ?? 'nobody',
  picturePath: pictureName,
  event: promotion && { ...promotion, text: promotion.description },
});

const NAVIGATOR_PACKET_APPLIERS: PacketAppliers<Navigator> = {
  roomsFound: (navigator, { category, query, sections }) =>
    navigator.receive({
      category,
      query,
      sections: sections.map(({ action, code, rooms, title, viewMode }) => ({
        code,
        title,
        extent: SECTION_EXTENTS[action] ?? 'complete',
        hasPictures: viewMode === PICTURE_VIEW,
        rooms: rooms.map(readRoomListing),
      })),
    }),
  roomModelsListed: (navigator, { models }) => navigator.listModels(models),
  roomCategoriesListed: (navigator, { categories }) =>
    navigator.listCategories(categories.filter(({ canChoose }) => canChoose)),
  ownRoomLimitDescribed: (navigator, { most, refusal }) => navigator.limitOwnRooms({ most, isReached: refusal !== 0 }),
  favouritesListed: (navigator, { roomIds }) => navigator.listFavourites(roomIds),
  favouriteChanged: (navigator, { isFavourite, roomId }) => navigator.changeFavourite(roomId, isFavourite),
  savedSearchesListed: (navigator, { searches }) => navigator.listSavedSearches(searches),
  foldedSectionsListed: (navigator, { codes }) => navigator.listFoldedSections(codes),
  homeRoomChosen: (navigator, { homeRoomId }) => navigator.chooseHomeRoom(homeRoomId),
};

export const applyNavigatorPacket = <Kind extends keyof PacketByKind>(
  navigator: Navigator,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => NAVIGATOR_PACKET_APPLIERS[kind]?.(navigator, packet, performance.now());
