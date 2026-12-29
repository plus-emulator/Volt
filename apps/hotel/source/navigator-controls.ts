import type { NavigatorControls, PanelName } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { type Navigator, type Player, type Room, type RoomSearch, RoomTrail } from '@volt/world';
import { createSignal } from 'solid-js';

const EVERY_ROOM: RoomSearch = { category: 'hotel_view', query: '' };

interface NavigatorSources {
  readonly navigator: Navigator;
  readonly player: Player;
  readonly room: Room;
  readonly session: HotelSession;
  readonly imageUrl: string;
  readonly openPanel: (name: PanelName) => void;
}

export const createNavigatorControls = ({
  imageUrl,
  navigator,
  openPanel,
  player,
  room,
  session,
}: NavigatorSources): NavigatorControls => {
  const [search, changeSearch] = createSignal(EVERY_ROOM);
  return {
    navigator,
    player,
    trail: new RoomTrail(room),
    search,
    changeSearch: (wanted) => void changeSearch(wanted),
    browseRoomsOf: (ownerName) => {
      changeSearch({ ...EVERY_ROOM, query: `owner:${ownerName}` });
      openPanel('navigator');
    },
    choices: session.navigator,
    searchRooms: session.navigator.searchRooms,
    enterRoom: (roomId, password) => session.enterRoom(roomId, password),
    answerDoorbell: session.moderation.answerDoorbell,
    leaveRoom: () => session.leaveRoom(),
    prepareRoom: session.navigator.prepareRoom,
    createRoom: session.navigator.createRoom,
    changeFavourite: session.navigator.changeFavourite,
    chooseHomeRoom: session.navigator.chooseHomeRoom,
    locateModelImage: (modelName) => `${imageUrl}/newroom/${modelName}.png`,
  };
};
