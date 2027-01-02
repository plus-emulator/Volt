import type { RoomListing as ListingEntry } from '@volt/protocol';
import type { Navigator, RoomListing, SectionExtent } from '@volt/world';
import { keepImageName } from './image-names.ts';
import { createApplier } from './packet-appliers.ts';
import { ACCESS_BY_NUMBER, TRADE_POLICIES } from './room-policy-numbers.ts';
import { PICTURE_VIEW } from './section-views.ts';

const SECTION_EXTENTS: readonly SectionExtent[] = ['complete', 'shortened', 'expanded'];

export const readRoomListing = ({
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

export const applyNavigatorPacket = createApplier<Navigator>({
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
  roomDescribed: (navigator, { room }) => navigator.describeRoom(readRoomListing(room)),
  roomModelsListed: (navigator, { models }) =>
    navigator.listModels(models.map((model) => ({ ...model, imageName: keepImageName(model.name) }))),
  roomCategoriesListed: (navigator, { categories }) =>
    navigator.listCategories(categories.filter(({ isAutomatic }) => !isAutomatic)),
  ownRoomLimitDescribed: (navigator, { most, refusal }) => navigator.limitOwnRooms({ most, isReached: refusal !== 0 }),
  favouritesListed: (navigator, { roomIds }) => navigator.listFavourites(roomIds),
  favouriteChanged: (navigator, { isFavourite, roomId }) => navigator.changeFavourite(roomId, isFavourite),
  savedSearchesListed: (navigator, { searches }) => navigator.listSavedSearches(searches),
  navigatorWindowRemembered: (navigator, { height, isPaneOpen, resultsMode, x, y }) =>
    navigator.rememberWindow({ x: Math.max(0, x), y: Math.max(0, y), height, isPaneOpen, resultsMode }),
  foldedSectionsListed: (navigator, { codes }) => navigator.listFoldedSections(codes),
  homeRoomChosen: (navigator, { homeRoomId }) => navigator.chooseHomeRoom(homeRoomId),
});
