import type { PacketReader } from './packet-reader.ts';

interface RollerRider {
  readonly movementKind: number;
  readonly roomIndex: number;
  readonly fromZ: number;
  readonly toZ: number;
}

export type OptionalRider = RollerRider | undefined;

export const readOptionalRider = (reader: PacketReader): OptionalRider =>
  reader.remainingBytes === 0
    ? undefined
    : {
        movementKind: reader.readInteger(),
        roomIndex: reader.readInteger(),
        fromZ: reader.readDecimal(),
        toZ: reader.readDecimal(),
      };
