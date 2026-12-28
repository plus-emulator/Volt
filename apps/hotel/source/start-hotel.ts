import { type ConnectionStatus, showHotelInterface } from '@volt/interface';
import { HotelSession } from '@volt/session';
import { Room } from '@volt/world';
import { createSignal } from 'solid-js';
import { loadHotelSettings } from './hotel-settings.ts';
import { RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';

export const startHotel = async (container: Element): Promise<void> => {
  const { assetUrl, socketUrl } = await loadHotelSettings();
  const address = new URLSearchParams(location.search);
  const room = new Room();
  const [connection, setConnection] = createSignal<ConnectionStatus>('connecting');
  const session = new HotelSession({
    socketUrl,
    ticket: address.get('sso') ?? '',
    room,
    onStatusChange: (status) => {
      setConnection(status);
      if (status === 'signedIn') session.enterRoom(Number(address.get('room')));
    },
  });
  const roomCanvas = new RoomCanvas(room, new RoomArt(assetUrl), {
    walkTo: (tile) => session.walkTo(tile),
    useFurniture: (furnitureId) => session.useFurniture(furnitureId),
  });
  showHotelInterface(container, {
    room,
    connection,
    chat: {
      speak: (text, volume) => session.speak(text, volume),
      showTyping: (isTyping) => session.showTyping(isTyping),
    },
    findSpeakerPosition: (roomIndex) => roomCanvas.findSpeakerPosition(roomIndex),
  });
  roomCanvas.attachTo(container);
};
