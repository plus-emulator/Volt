import type { Contributions, GroupControls, LinkControls, NavigatorControls, PanelName } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { EVERY_ROOM, type Navigator, type Player, type Reports, type Room, RoomTrail } from '@volt/world';
import type { HotelSettings } from './hotel-settings.ts';

interface NavigatorSources {
  readonly contributions: Contributions;
  readonly navigator: Navigator;
  readonly player: Player;
  readonly room: Room;
  readonly session: HotelSession;
  readonly reports: Reports;
  readonly groups: GroupControls;
  readonly links: LinkControls;
  readonly settings: HotelSettings;
  readonly openPanel: (name: PanelName) => void;
}

export const createNavigatorControls = ({
  contributions,
  groups,
  links,
  navigator,
  openPanel,
  player,
  reports,
  room,
  session,
  settings: { imageUrl },
}: NavigatorSources): NavigatorControls => ({
  buttons: contributions.buttons.roomListing,
  navigator,
  player,
  trail: new RoomTrail(room),
  groups,
  browseRooms: (query) => {
    navigator.changeSearch({ ...EVERY_ROOM, query });
    openPanel('navigator');
  },
  openProfile: session.profile.open,
  openEventShop: () => links.follow('catalog/open/room_ad'),
  openSettings: (listing) => {
    if (room.visit.phase === 'inside' && room.visit.roomId === listing.id) openPanel('room');
    else navigator.edit(listing);
  },
  reportRoom: (roomId) => reports.start({ kind: 'room', roomId }),
  choices: session.navigator,
  searchRooms: session.navigator.searchRooms,
  enterRoom: (roomId, password) => session.enterRoom(roomId, password),
  enterRandomRoom: session.navigator.enterRandomRoom,
  answerDoorbell: session.moderation.answerDoorbell,
  leaveRoom: () => session.leaveRoom(),
  prepareRoom: session.navigator.prepareRoom,
  createRoom: session.navigator.createRoom,
  changeFavourite: session.navigator.changeFavourite,
  chooseHomeRoom: session.navigator.chooseHomeRoom,
  locatePicture: (path) => `${imageUrl}/${path}`,
  locateModelImage: (modelName) => `${imageUrl}/newroom/${modelName}.png`,
});
