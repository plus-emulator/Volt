import type { PacketReader } from './packet-reader.ts';

export interface FurnitureType {
  readonly kind: 'floor' | 'wall';
  readonly typeId: number;
  readonly posterId: string;
}

export const readFurnitureType = (reader: PacketReader): FurnitureType => ({
  kind: reader.readBoolean() ? 'wall' : 'floor',
  typeId: reader.readInteger(),
  posterId: reader.readString(),
});
