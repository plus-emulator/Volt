import { type FurnitureState, readFurnitureState } from './furniture-state.ts';
import { type FurnitureType, readFurnitureType } from './furniture-type.ts';
import type { PacketReader } from './packet-reader.ts';

export interface StoredFurniture extends FurnitureType {
  readonly id: number;
  readonly reservedNumber: number;
  readonly depositId: number;
  readonly canStack: boolean;
  readonly category: number;
  readonly state: FurnitureState;
}

export const readStoredFurniture = (reader: PacketReader): StoredFurniture => {
  const furniture = {
    id: reader.readInteger(),
    reservedNumber: reader.readInteger(),
    depositId: reader.readLong(),
    ...readFurnitureType(reader),
    canStack: reader.readBoolean(),
    category: reader.readInteger(),
    state: readFurnitureState(reader),
  };
  if (furniture.kind === 'floor') reader.readInteger();
  return furniture;
};
