import type { HotelSession } from '@volt/session';
import type { HotelSettings } from '../hotel-files/hotel-settings.ts';

const WEBSITE_CHANNEL = 'hotel-session';
const FRAME_MESSAGE = `Volt_LegacyExternalInterface${JSON.stringify({ method: 'logout', params: [] })}`;

const tellWebsite = (): void => {
  if (window.top && window.top !== window) {
    window.top.postMessage(FRAME_MESSAGE, '*');
    return;
  }
  const channel = new BroadcastChannel(WEBSITE_CHANNEL);
  channel.postMessage({ type: 'logout-requested' });
  channel.close();
};

export const logOut = (session: HotelSession, { logoutUrl }: HotelSettings): void => {
  session.logOut();
  if (logoutUrl) window.open(logoutUrl, '_top');
  else tellWebsite();
};
