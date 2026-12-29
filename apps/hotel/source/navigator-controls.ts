import type { NavigatorControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Navigator, Player } from '@volt/world';

interface NavigatorSources {
  readonly navigator: Navigator;
  readonly player: Player;
  readonly session: HotelSession;
  readonly imageUrl: string;
}

export const createNavigatorControls = ({
  imageUrl,
  navigator,
  player,
  session,
}: NavigatorSources): NavigatorControls => ({
  navigator,
  player,
  searchRooms: (search) => session.searchRooms(search),
  enterRoom: (roomId, password) => session.enterRoom(roomId, password),
  answerDoorbell: (playerName, isWelcome) => session.answerDoorbell(playerName, isWelcome),
  leaveRoom: () => session.leaveRoom(),
  prepareRoom: session.navigator.prepareRoom,
  createRoom: session.navigator.createRoom,
  changeFavourite: session.navigator.changeFavourite,
  chooseHomeRoom: session.navigator.chooseHomeRoom,
  locateModelImage: (modelName) => `${imageUrl}/newroom/${modelName}.png`,
});
