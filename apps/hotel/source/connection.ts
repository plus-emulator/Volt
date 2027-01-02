import { BundleLoader } from '@volt/assets';
import { type EarlySocket, openSocket } from '@volt/session/open-socket.ts';
import { FIRST_ROOM_FILES } from './hotel-files/first-room-files.ts';
import { type LoadedSettings, loadHotelSettings } from './hotel-files/hotel-settings.ts';
import { startLoadingText } from './hotel-files/load-text.ts';

export interface Connection extends LoadedSettings {
  readonly loader: BundleLoader;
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
  const loadedSettings = await loadHotelSettings();
  const { settings } = loadedSettings;
  for (const file of FIRST_ROOM_FILES) startLoadingText(`${settings.assetUrl}/packed/${file}`);
  return { ...loadedSettings, loader, earlySocket: openSocket(settings.socketUrl, ticket) };
};

const isRefused = document.querySelector('.refusal') !== null;
export const connection = isRefused ? undefined : connect();
