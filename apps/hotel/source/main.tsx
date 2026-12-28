import '@volt/interface/design-tokens.css';
import './room-canvas.css';
import { startHotel } from './start-hotel.ts';

const hotelElement = document.querySelector('#hotel');
if (!hotelElement) throw new Error('The page has no #hotel element');

void startHotel(hotelElement);
