import type { PacketReader } from './packet-reader.ts';

const FLOOR_CODE = 1;
const LIMITED_CODE = 3;

interface LimitedEdition {
  readonly serialNumber: number;
  readonly seriesSize: number;
}

export interface MarketFurniture {
  readonly kind: 'floor' | 'wall';
  readonly typeId: number;
  readonly state: string;
  readonly limitedEdition: LimitedEdition | undefined;
}

const readState = (reader: PacketReader, code: number): Pick<MarketFurniture, 'state' | 'limitedEdition'> => {
  if (code === LIMITED_CODE) {
    const limitedEdition = { serialNumber: reader.readInteger(), seriesSize: reader.readInteger() };
    return { state: '', limitedEdition };
  }
  if (code === FLOOR_CODE) reader.readInteger();
  return { state: reader.readString(), limitedEdition: undefined };
};

export const readMarketFurniture = (reader: PacketReader): MarketFurniture => {
  const code = reader.readInteger();
  const kind = code === FLOOR_CODE || code === LIMITED_CODE ? 'floor' : 'wall';
  return { kind, typeId: reader.readInteger(), ...readState(reader, code) };
};
