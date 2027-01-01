import type { Contributions, GroupControls, LinkControls, NavigatorControls, ReportWindow } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { type Navigator, type Player, type Room, type RoomListing, RoomTrail } from '@volt/world';
import type { HotelSettings } from './hotel-settings.ts';
import type { InterfaceRequests } from './interface-requests.ts';

interface NavigatorSources extends Pick<InterfaceRequests, 'browsing' | 'openPanel'> {
  readonly contributions: Contributions;
  readonly navigator: Navigator;
  readonly player: Player;
  readonly room: Room;
  readonly session: HotelSession;
  readonly reportWindow: ReportWindow;
  readonly groups: GroupControls;
  readonly links: LinkControls;
  readonly settings: HotelSettings;
  readonly locateImage: (path: string) => string;
}

const isLockedFor = ({ access, ownerId }: RoomListing, { details }: Player): boolean =>
  (access === 'doorbell' || access === 'password') && ownerId !== details?.id;

export const createNavigatorControls = ({
  browsing,
  contributions,
  groups,
  links,
  locateImage,
  navigator,
  openPanel,
  player,
  reportWindow,
  room,
  session,
  settings: { habboPagesUrl },
}: NavigatorSources): NavigatorControls => ({
  buttons: contributions.buttons.roomListing,
  navigator,
  player,
  trail: new RoomTrail(room),
  groups,
  browsing,
  openProfile: session.profile.open,
  openEventShop: () => links.follow('catalog/open/room_ad'),
  openClub: () => links.follow('habboUI/open/hccenter'),
  openHelpPage: habboPagesUrl ? (page) => links.follow(`habbopages/${page}`) : undefined,
  openSettings: (listing) => {
    if (room.visit.phase === 'inside' && room.visit.roomId === listing.id) openPanel('room', 'settings');
    else browsing.edit(listing);
  },
  reportRoom: ({ id, name }) => reportWindow.open({ kind: 'room', roomId: id, name }),
  commands: session.navigator,
  enterRoom: (roomId, password) => {
    const listing = password === undefined ? navigator.findListing(roomId) : undefined;
    const lockedRoom = listing && isLockedFor(listing, player) ? listing : undefined;
    if (lockedRoom) navigator.stopAtDoor(lockedRoom);
    else session.enterRoom(roomId, password);
  },
  answerDoorbell: session.panelCommands.moderation.answerDoorbell,
  leaveRoom: () => session.leaveRoom(),
  leaveDoor: () => navigator.stopAtDoor(undefined),
  forgetRefusal: room.forgetRefusal,
  changeFavourite: (roomId, isFavourite) => {
    if (isFavourite && navigator.hasMostFavourites) openPanel('favourites-full');
    else session.navigator.changeFavourite(roomId, isFavourite);
  },
  locatePicture: locateImage,
  locateModelImage: (modelName) => locateImage(`newroom/${modelName}.png`),
});
