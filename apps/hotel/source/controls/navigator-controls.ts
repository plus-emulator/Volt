import type { NavigatorControls, ReportWindow } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { type Navigator, type Player, type Room, type RoomListing, RoomTrail } from '@volt/world';
import type { InterfaceRequests } from './interface-requests.ts';

interface NavigatorSources extends Pick<InterfaceRequests, 'browsing' | 'openPanel'> {
  readonly navigator: Navigator;
  readonly player: Player;
  readonly room: Room;
  readonly session: HotelSession;
  readonly reportWindow: ReportWindow;
}

const isLockedFor = ({ access, ownerId }: RoomListing, { details }: Player): boolean =>
  (access === 'doorbell' || access === 'password') && ownerId !== details?.id;

export const createNavigatorControls = ({
  browsing,
  navigator,
  openPanel,
  player,
  reportWindow,
  room,
  session,
}: NavigatorSources): NavigatorControls => ({
  navigator,
  trail: new RoomTrail(room),
  browsing,
  openSettings: (listing) => {
    if (room.visit.phase === 'inside' && room.visit.roomId === listing.id) openPanel('room', 'settings');
    else browsing.edit(listing);
  },
  reportRoom: ({ id, name }) => reportWindow.open({ kind: 'room', roomId: id, name }),
  commands: session.navigator,
  enterRoom: (roomId, password) => {
    const listing = password === undefined ? navigator.findListing(roomId) : undefined;
    if (listing && isLockedFor(listing, player)) {
      browsing.stopAtDoor(listing);
      return 'stoppedAtDoor';
    }
    session.enterRoom(roomId, password);
    return 'entering';
  },
  leaveRoom: () => session.leaveRoom(),
  changeFavourite: (roomId, isFavourite) => {
    if (isFavourite && navigator.hasMostFavourites) openPanel('favourites-full');
    else session.navigator.changeFavourite(roomId, isFavourite);
  },
});
