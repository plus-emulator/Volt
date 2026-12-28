import type { IncomingPacket } from '@volt/protocol';

export type PacketByKind = { readonly [Packet in IncomingPacket as Packet['kind']]: Packet };

export type PacketAppliers<Target> = {
  readonly [Kind in keyof PacketByKind]?: (target: Target, packet: PacketByKind[Kind], now: number) => void;
};
