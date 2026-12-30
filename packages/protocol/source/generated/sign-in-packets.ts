import { PacketWriter } from '../packet-writer.ts';

export const encodeClientHello = (packet: {
  readonly build: string;
  readonly clientType: string;
  readonly platform: number;
  readonly deviceCategory: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(4000)
    .writeString(packet.build)
    .writeString(packet.clientType)
    .writeInteger(packet.platform)
    .writeInteger(packet.deviceCategory)
    .finish();

export const encodeLogin = (packet: {
  readonly ticket: string;
  readonly elapsedMilliseconds: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1438).writeString(packet.ticket).writeInteger(packet.elapsedMilliseconds).finish();

export const PROTOCOL_BUILD = 'WIN63-202612261737-810952826';
