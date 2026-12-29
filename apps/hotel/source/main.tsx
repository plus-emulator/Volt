import '@fontsource/ubuntu/400.css';
import '@fontsource/ubuntu/400-italic.css';
import '@fontsource/ubuntu/700.css';
import '@fontsource/ubuntu/700-italic.css';
import '@volt/interface/design-tokens.css';
import './room-canvas.css';
import { connection, loader } from './connection.ts';
import { startHotel } from './start-hotel.ts';

const hotelElement = document.querySelector('.hotel');
if (!hotelElement) throw new Error('The page has no hotel element');

void startHotel(hotelElement, { connection, loader });
