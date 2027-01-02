import type { IncomingPacket, PanelPacket } from '@volt/protocol';

export type PacketByKind = { readonly [Packet in IncomingPacket as Packet['kind']]: Packet };

type PacketAppliers<Target> = {
  readonly [Kind in keyof PacketByKind]?: (target: Target, packet: PacketByKind[Kind], now: number) => void;
};

export const createApplier = <Target>(appliers: PacketAppliers<Target>) => {
  const applyNow = <Kind extends keyof PacketByKind>(target: Target, kind: Kind, packet: PacketByKind[Kind]): void =>
    appliers[kind]?.(target, packet, performance.now());
  const at =
    (moment: number) =>
    <Kind extends keyof PacketByKind>(target: Target, kind: Kind, packet: PacketByKind[Kind]): void =>
      appliers[kind]?.(target, packet, moment);
  return Object.assign(applyNow, { at });
};

export const createPanelApplier = <Target>(appliers: Pick<PacketAppliers<Target>, PanelPacket['kind']>) =>
  Object.assign(createApplier<Target>(appliers), {
    canApply: (kind: IncomingPacket['kind']): boolean => Object.hasOwn(appliers, kind),
  });
