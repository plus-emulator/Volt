import type { GroupControls, NavigatorControls, PanelName } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { EVERY_ROOM, type Navigator, type Player, type Reports, type Room, RoomTrail } from '@volt/world';

interface NavigatorSources {
  readonly navigator: Navigator;
  readonly player: Player;
  readonly room: Room;
  readonly session: HotelSession;
  readonly reports: Reports;
  readonly groups: GroupControls;
  readonly followLink: (link: string) => void;
  readonly imageUrl: string;
  readonly openPanel: (name: PanelName) => void;
}

export const createNavigatorControls = ({
  followLink,
  groups,
  imageUrl,
  navigator,
  openPanel,
  player,
  reports,
  room,
  session,
}: NavigatorSources): NavigatorControls => ({
  navigator,
  player,
  trail: new RoomTrail(room),
  groups,
  browseRooms: (query) => {
    navigator.changeSearch({ ...EVERY_ROOM, query });
    openPanel('navigator');
  },
  openProfile: session.profile.open,
  openEventShop: () => followLink('catalog/open/room_ad'),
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
