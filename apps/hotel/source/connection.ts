import { BundleLoader } from '@volt/assets';
import { type EarlySocket, openSocket } from '@volt/session/open-socket.ts';
import { type HotelSettings, loadHotelSettings } from './hotel-settings.ts';

export interface Connection {
  readonly settings: HotelSettings;
  readonly earlySocket: EarlySocket;
}

const takeTicket = (): string => {
  const address = new URL(location.href);
  const ticket = address.searchParams.get('sso') ?? '';
  address.searchParams.delete('sso');
  history.replaceState(null, '', address);
  return ticket;
};

const connect = async (): Promise<Connection> => {
  if (!document.querySelector('.hotel')) throw new Error('This browser cannot open the hotel');
  const ticket = takeTicket();
  const settings = await loadHotelSettings();
  return { settings, earlySocket: openSocket(settings.socketUrl, ticket) };
};

export const loader = new BundleLoader();
export const connection = connect();
