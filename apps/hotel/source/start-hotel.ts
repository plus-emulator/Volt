import { type ConnectionStatus, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { Inventory, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import { createBuildingControls } from './building-controls.ts';
import { FurnitureBuilder } from './furniture-builder.ts';
import { loadFurnitureDescriber } from './furniture-describer.ts';
import { loadFurnitureNames } from './furniture-names.ts';
import { FurnitureSelection } from './furniture-selection.ts';
import { loadHotelSettings } from './hotel-settings.ts';
import { RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';
import { RoomPointer } from './room-pointer.ts';

export const startHotel = async (container: Element): Promise<void> => {
  const { assetUrl, furnitureIconUrl, socketUrl } = await loadHotelSettings();
  const address = new URLSearchParams(location.search);
  const room = new Room();
  const inventory = new Inventory();
  const names = loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`);
  const loadDescriber = () =>
    loadFurnitureDescriber({ names, titlesUrl: `${assetUrl}/packed/furniture-titles.txt`, iconUrl: furnitureIconUrl });
  const [connection, setConnection] = createSignal<ConnectionStatus>('connecting');
  const session = new HotelSession({
    socketUrl,
    ticket: address.get('sso') ?? '',
    room,
    inventory,
    onStatusChange: (status) => {
      setConnection(status);
      if (status === 'signedIn') session.enterRoom(Number(address.get('room')));
    },
  });
  const roomCanvas = new RoomCanvas(room, new RoomArt(assetUrl, names));
  const builder = new FurnitureBuilder({ room, inventory, session, scene: roomCanvas.scene });
  const selection = new FurnitureSelection(room);
  const pointer = new RoomPointer({
    room,
    roomCanvas,
    builder,
    walkTo: (tile) => session.walkTo(tile),
    useFurniture: (furnitureId) => session.useFurniture(furnitureId),
    selectFurniture: (furnitureId) => selection.select(furnitureId),
  });
  showHotelInterface(container, {
    room,
    connection,
    chat: {
      speak: (text, volume) => session.speak(text, volume),
      showTyping: (isTyping) => session.showTyping(isTyping),
    },
    building: createBuildingControls({ inventory, session, builder, selection, loadDescriber }),
    findSpeakerPosition: (roomIndex) => roomCanvas.findSpeakerPosition(roomIndex),
  });
  pointer.attach();
  roomCanvas.attachTo(container);
};
