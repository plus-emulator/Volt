import { type FurnitureState, readFurnitureState } from './furniture-state.ts';
import type { PacketReader } from './packet-reader.ts';

const WALL_KIND = 'I';

export interface OwnedFurniture {
  readonly id: number;
  readonly kind: 'floor' | 'wall';
  readonly typeId: number;
  readonly category: number;
  readonly state: FurnitureState;
  readonly canRecycle: boolean;
  readonly canTrade: boolean;
  readonly canStack: boolean;
  readonly canSell: boolean;
  readonly secondsToExpiration: number;
  readonly hasRentStarted: boolean;
  readonly roomId: number;
  readonly slotName: string;
  readonly extra: number;
}

export const readOwnedFurniture = (reader: PacketReader): OwnedFurniture => {
  const placementId = reader.readInteger();
  const kind = reader.readString() === WALL_KIND ? 'wall' : 'floor';
  const id = reader.readInteger();
  return {
    id: id || placementId,
    kind,
    typeId: reader.readInteger(),
    category: reader.readInteger(),
    state: readFurnitureState(reader),
    canRecycle: reader.readBoolean(),
    canTrade: reader.readBoolean(),
    canStack: reader.readBoolean(),
    canSell: reader.readBoolean(),
    secondsToExpiration: reader.readInteger(),
    hasRentStarted: reader.readBoolean(),
    roomId: reader.readInteger(),
    slotName: kind === 'floor' ? reader.readString() : '',
    extra: kind === 'floor' ? reader.readInteger() : 0,
  };
};
