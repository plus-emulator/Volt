import { encodeClientHello, encodeLogin, PROTOCOL_BUILD } from '@volt/protocol/sign-in-packets.ts';
import type { PacketSender } from './packet-sender.ts';

const CLIENT_TYPE = 'VOLT2';
const BROWSER_PLATFORM = 2;
const BROWSER_DEVICE = 1;

export const signIn = (ticket: string, send: PacketSender): void => {
  send(
    encodeClientHello({
      build: PROTOCOL_BUILD,
      clientType: CLIENT_TYPE,
      platform: BROWSER_PLATFORM,
      deviceCategory: BROWSER_DEVICE,
    }),
  );
  send(encodeLogin({ ticket, elapsedMilliseconds: Math.round(performance.now()) }));
};
