import type { PacketReader } from './packet-reader.ts';

export interface Friend {
  readonly id: number;
  readonly name: string;
  readonly gender: number;
  readonly isOnline: boolean;
  readonly canFollow: boolean;
  readonly figure: string;
  readonly category: number;
  readonly motto: string;
  readonly realName: string;
  readonly externalName: string;
  readonly canReceiveOffline: boolean;
  readonly isClubMember: boolean;
  readonly isOnPhone: boolean;
  readonly relationship: number;
}

export const readFriend = (reader: PacketReader): Friend => ({
  id: reader.readInteger(),
  name: reader.readString(),
  gender: reader.readInteger(),
  isOnline: reader.readBoolean(),
  canFollow: reader.readBoolean(),
  figure: reader.readString(),
  category: reader.readInteger(),
  motto: reader.readString(),
  realName: reader.readString(),
  externalName: reader.readString(),
  canReceiveOffline: reader.readBoolean(),
  isClubMember: reader.readBoolean(),
  isOnPhone: reader.readBoolean(),
  relationship: reader.readShort(),
});
