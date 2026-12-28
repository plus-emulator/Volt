import { type ConnectionStatus, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { Inventory, Navigator, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { FurnitureBuilder } from './furniture-builder.ts';
import { loadFurnitureDescriber } from './furniture-describer.ts';
import { loadFurnitureNames } from './furniture-names.ts';
import { FurnitureSelection } from './furniture-selection.ts';
import { loadHotelSettings } from './hotel-settings.ts';
import { createNavigatorControls } from './navigator-controls.ts';
import { RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';
import { RoomPointer } from './room-pointer.ts';

export const startHotel = async (container: Element): Promise<void> => {
  const { assetUrl, furnitureIconUrl, socketUrl } = await loadHotelSettings();
  const address = new URLSearchParams(location.search);
  const room = new Room();
  const inventory = new Inventory();
  const navigator = new Navigator();
  const firstRoomId = Number(address.get('room'));
  const names = loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`);
  const loadDescriber = () =>
    loadFurnitureDescriber({ names, titlesUrl: `${assetUrl}/packed/furniture-titles.txt`, iconUrl: furnitureIconUrl });
  const [connection, setConnection] = createSignal<ConnectionStatus>('connecting');
  const session = new HotelSession({
    socketUrl,
    ticket: address.get('sso') ?? '',
    room,
    inventory,
    navigator,
    onStatusChange: (status) => {
      if (status === 'signedIn' && firstRoomId > 0) session.enterRoom(firstRoomId);
      setConnection(status);
    },
  });
  const [cameraShift, setCameraShift] = createSignal(0);
  const art = new RoomArt(assetUrl, names);
  const roomCanvas = new RoomCanvas(room, art, setCameraShift);
  const builder = new FurnitureBuilder({ room, inventory, session, scene: roomCanvas.scene });
  const selection = new FurnitureSelection(room);
  const pointer = new RoomPointer({
    room,
    roomCanvas,
    builder,
    walkTo: (tile) => session.avatar.walkTo(tile),
    useFurniture: (furniture) => session.furniture.use(furniture),
    selectFurniture: (furniture) => selection.select(furniture),
  });
  showHotelInterface(container, {
    room,
    connection,
    avatar: session.avatar,
    navigation: createNavigatorControls(navigator, session),
    building: createBuildingControls({ inventory, session, builder, selection, loadDescriber }),
    view: {
      cameraShift,
      locateSpeaker: (roomIndex) => roomCanvas.locateSpeaker(roomIndex),
      loadPortrait: async ({ figure, kind }) => (kind === 'pet' ? undefined : art.loadPortrait(figure)),
    },
  });
  pointer.attach();
  roomCanvas.attachTo(container);
};
