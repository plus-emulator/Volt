import '@fontsource/ubuntu/400.css';
import '@fontsource/ubuntu/400-italic.css';
import '@fontsource/ubuntu/700.css';
import '@fontsource/ubuntu/700-italic.css';
import '@volt/interface/design-tokens.css';
import './room-view/room-canvas.css';
import { showHotelMessage } from '@volt/interface';
import { type Connection, connection } from './connection.ts';
import { startHotel } from './start-hotel.ts';

const openHotel = async (opening: Promise<Connection>): Promise<void> => {
  const hotelElement = document.querySelector('.hotel');
  if (!hotelElement) throw new Error('The page has no hotel element');
  try {
    startHotel(hotelElement, await opening);
  } catch (error) {
    reportError(error);
    showHotelMessage(hotelElement, 'The hotel could not be opened. Please try again later.');
  }
};

if (connection) void openHotel(connection);
