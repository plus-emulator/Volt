import type { PacketReader } from './packet-reader.ts';

const FLOOR_CODE = 1;
const LIMITED_CODE = 3;

export interface MarketFurniture {
  readonly kind: 'floor' | 'wall';
  readonly typeId: number;
  readonly state: string;
  readonly editionNumber: number;
}

const readState = (reader: PacketReader, code: number): Pick<MarketFurniture, 'state' | 'editionNumber'> => {
  if (code === LIMITED_CODE) {
    const editionNumber = reader.readInteger();
    reader.readInteger();
    return { state: '', editionNumber };
  }
  if (code === FLOOR_CODE) reader.readInteger();
  return { state: reader.readString(), editionNumber: 0 };
};

export const readMarketFurniture = (reader: PacketReader): MarketFurniture => {
  const code = reader.readInteger();
  const kind = code === FLOOR_CODE || code === LIMITED_CODE ? 'floor' : 'wall';
  return { kind, typeId: reader.readInteger(), ...readState(reader, code) };
};
