import { BundleLoader } from '@volt/assets';
import { type EarlySocket, openSocket } from '@volt/session/open-socket.ts';
import { type HotelSettings, loadHotelSettings } from './hotel-settings.ts';

export interface Connection {
  readonly loader: BundleLoader;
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
  const loader = new BundleLoader();
  const ticket = takeTicket();
  const settings = await loadHotelSettings();
  return { loader, settings, earlySocket: openSocket(settings.socketUrl, ticket) };
};

const isRefused = document.querySelector('.refusal') !== null;
export const connection = isRefused ? undefined : connect();
