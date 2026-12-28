import type { PacketReader } from './packet-reader.ts';

const BADGE_KIND = 'b';

interface LimitedEdition {
  readonly size: number;
  readonly remaining: number;
}

export interface CatalogueProduct {
  readonly kind: string;
  readonly typeId: number;
  readonly variant: string;
  readonly quantity: number;
  readonly limitedEdition: LimitedEdition | undefined;
}

const readLimitedEdition = (reader: PacketReader): LimitedEdition => ({
  size: reader.readInteger(),
  remaining: reader.readInteger(),
});

export const readCatalogueProduct = (reader: PacketReader): CatalogueProduct => {
  const kind = reader.readString();
  if (kind === BADGE_KIND) {
    return { kind, typeId: 0, variant: reader.readString(), quantity: 1, limitedEdition: undefined };
  }
  return {
    kind,
    typeId: reader.readInteger(),
    variant: reader.readString(),
    quantity: reader.readInteger(),
    limitedEdition: reader.readBoolean() ? readLimitedEdition(reader) : undefined,
  };
};
