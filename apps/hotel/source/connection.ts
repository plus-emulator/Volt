import { BundleLoader } from '@volt/assets';
import { openSocket } from '@volt/session/open-socket.ts';
import { type HotelSettings, loadHotelSettings } from './hotel-settings.ts';

export interface Connection {
  readonly settings: HotelSettings;
  readonly socket: WebSocket;
}

const connect = async (): Promise<Connection> => {
  const settings = await loadHotelSettings();
  return { settings, socket: openSocket(settings.socketUrl) };
};

export const loader = new BundleLoader();
export const connection = connect();
