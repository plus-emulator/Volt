import type { PacketReader } from './packet-reader.ts';

export interface GroupSummary {
  readonly id: number;
  readonly name: string;
  readonly description: string;
  readonly badge: string;
  readonly memberCount: number;
  readonly role: number;
  readonly roomId: number;
}

export const readGroupSummary = (reader: PacketReader): GroupSummary => ({
  id: reader.readInteger(),
  name: reader.readString(),
  description: reader.readString(),
  badge: reader.readString(),
  memberCount: reader.readInteger(),
  role: reader.readInteger(),
  roomId: reader.readInteger(),
});
