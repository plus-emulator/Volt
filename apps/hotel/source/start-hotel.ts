import { HotelSession } from '@volt/session';
import { Room } from '@volt/world';
import { loadHotelSettings } from './hotel-settings.ts';
import { RoomArt } from './room-art.ts';
import { RoomCanvas } from './room-canvas.ts';

export const startHotel = async (container: Element): Promise<void> => {
  const { assetUrl, socketUrl } = await loadHotelSettings();
  const address = new URLSearchParams(location.search);
  const room = new Room();
  const roomCanvas = new RoomCanvas(room, new RoomArt(assetUrl), {
    walkTo: (tile) => session.walkTo(tile),
    useFurniture: (furnitureId) => session.useFurniture(furnitureId),
  });
  const session = new HotelSession({
    socketUrl,
    ticket: address.get('sso') ?? '',
    room,
    onStatusChange: (status) => {
      if (status === 'signedIn') session.enterRoom(Number(address.get('room')));
    },
  });
  roomCanvas.attachTo(container);
};
