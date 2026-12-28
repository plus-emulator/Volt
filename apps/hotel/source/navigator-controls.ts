import type { NavigatorControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Navigator } from '@volt/world';

export const createNavigatorControls = (navigator: Navigator, session: HotelSession): NavigatorControls => ({
  navigator,
  searchRooms: (search) => session.searchRooms(search),
  enterRoom: (roomId, password) => session.enterRoom(roomId, password),
  answerDoorbell: (playerName, isWelcome) => session.answerDoorbell(playerName, isWelcome),
  leaveRoom: () => session.leaveRoom(),
});
