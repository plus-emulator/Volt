import { type FurnitureState, readFurnitureState } from './furniture-state.ts';
import type { PacketReader } from './packet-reader.ts';

const WALL_KIND = 'I';

interface TradedFurniture {
  readonly id: number;
  readonly kind: 'floor' | 'wall';
  readonly typeId: number;
  readonly category: number;
  readonly canStack: boolean;
  readonly state: FurnitureState;
  readonly dayMade: number;
  readonly monthMade: number;
  readonly yearMade: number;
  readonly extra: number;
}

export interface TradeSide {
  readonly accountId: number;
  readonly furniture: readonly TradedFurniture[];
  readonly furnitureCount: number;
  readonly credits: number;
}

const readTradedFurniture = (reader: PacketReader): TradedFurniture => {
  const placementId = reader.readInteger();
  const kind = reader.readString() === WALL_KIND ? 'wall' : 'floor';
  return {
    id: reader.readInteger() || placementId,
    kind,
    typeId: reader.readInteger(),
    category: reader.readInteger(),
    canStack: reader.readBoolean(),
    state: readFurnitureState(reader),
    dayMade: reader.readInteger(),
    monthMade: reader.readInteger(),
    yearMade: reader.readInteger(),
    extra: kind === 'floor' ? reader.readInteger() : 0,
  };
};

export const readTradeSide = (reader: PacketReader): TradeSide => ({
  accountId: reader.readInteger(),
  furniture: reader.readList(readTradedFurniture),
  furnitureCount: reader.readInteger(),
  credits: reader.readInteger(),
});
