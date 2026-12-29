import type { PacketReader } from './packet-reader.ts';

export interface WarehousePlacement {
  readonly pageId: number;
  readonly offerId: number;
  readonly variant: string;
  readonly spot:
    | { readonly kind: 'floor'; readonly x: number; readonly y: number; readonly rotation: number }
    | { readonly kind: 'wall'; readonly wallPosition: string };
}

const FLOOR_KIND = 0;

export const readWarehousePlacement = (reader: PacketReader): WarehousePlacement => {
  const kindNumber = reader.readInteger();
  return {
    pageId: reader.readInteger(),
    offerId: reader.readInteger(),
    variant: reader.readString(),
    spot:
      kindNumber === FLOOR_KIND
        ? { kind: 'floor', x: reader.readInteger(), y: reader.readInteger(), rotation: reader.readInteger() }
        : { kind: 'wall', wallPosition: reader.readString() },
  };
};
