import type { Contributions, GroupControls, LinkControls, NavigatorControls, PanelName } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import {
  EVERY_ROOM,
  type Navigator,
  OWN_ROOMS,
  type Player,
  type Reports,
  type Room,
  type RoomListing,
  type RoomSearch,
  RoomTrail,
} from '@volt/world';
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
  readonly locateImage: (path: string) => string;
  readonly openPanel: (name: PanelName, section?: string) => void;
}

const isLockedFor = ({ access, ownerId }: RoomListing, { details }: Player): boolean =>
  (access === 'doorbell' || access === 'password') && ownerId !== details?.id;

const createBrowsing = (
  navigator: Navigator,
  openPanel: NavigatorSources['openPanel'],
): Pick<NavigatorControls, 'browseOwnRooms' | 'browseRooms'> => {
  const browse = (search: RoomSearch): void => {
    navigator.changeSearch(search);
    openPanel('navigator');
  };
  return {
    browseRooms: (query) => browse({ ...EVERY_ROOM, query }),
    browseOwnRooms: () => browse(OWN_ROOMS),
  };
};

export const createNavigatorControls = ({
  contributions,
  groups,
  links,
  locateImage,
  navigator,
  openPanel,
  player,
  reports,
  room,
  session,
  settings: { habboPagesUrl },
}: NavigatorSources): NavigatorControls => ({
  buttons: contributions.buttons.roomListing,
  navigator,
  player,
  trail: new RoomTrail(room),
  groups,
  ...createBrowsing(navigator, openPanel),
  describeRoom: session.navigator.describeRoom,
  openProfile: session.profile.open,
  openEventShop: () => links.follow('catalog/open/room_ad'),
  openClub: () => links.follow('habboUI/open/hccenter'),
  openHelpPage: habboPagesUrl ? (page) => links.follow(`habbopages/${page}`) : undefined,
  openSettings: (listing) => {
    if (room.visit.phase === 'inside' && room.visit.roomId === listing.id) openPanel('room', 'settings');
    else navigator.edit(listing);
  },
  reportRoom: ({ id, name }) => reports.start({ kind: 'room', roomId: id, name }),
  choices: session.navigator,
  searchRooms: session.navigator.searchRooms,
  enterRoom: (roomId, password) => {
    const listing = password === undefined ? navigator.findListing(roomId) : undefined;
    const lockedRoom = listing && isLockedFor(listing, player) ? listing : undefined;
    if (lockedRoom) navigator.stopAtDoor(lockedRoom);
    else session.enterRoom(roomId, password);
  },
  enterRandomRoom: session.navigator.enterRandomRoom,
  answerDoorbell: session.panelCommands.moderation.answerDoorbell,
  leaveRoom: () => session.leaveRoom(),
  leaveDoor: () => navigator.stopAtDoor(undefined),
  forgetRefusal: room.forgetRefusal,
  startCreating: session.navigator.startCreating,
  createRoom: session.navigator.createRoom,
  changeFavourite: session.navigator.changeFavourite,
  chooseHomeRoom: session.navigator.chooseHomeRoom,
  locatePicture: locateImage,
  locateModelImage: (modelName) => locateImage(`newroom/${modelName}.png`),
});
