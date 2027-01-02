import { COMPETITION_ROOMS, type Navigator } from '@volt/world';
import { readRoomListing } from './apply-navigator-packet.ts';
import { createPanelApplier } from './packet-appliers.ts';

export const applyCompetitionRoomsPacket = createPanelApplier<Navigator>({
  competitionRoomsCounted: (navigator, pages) => navigator.countCompetitionRooms(pages),
  roomsListed: (navigator, { query, rooms }) =>
    navigator.receive({
      category: COMPETITION_ROOMS,
      query,
      sections: [{ code: query, title: '', extent: 'complete', hasPictures: false, rooms: rooms.map(readRoomListing) }],
    }),
});
