import type { PacketReader } from './packet-reader.ts';

const INVITED_ROLE = 5;

export interface GroupMember {
  readonly role: number;
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly memberSince: string;
  readonly invitationId: number;
}

export const readGroupMember = (reader: PacketReader): GroupMember => {
  const member = {
    role: reader.readInteger(),
    accountId: reader.readInteger(),
    name: reader.readString(),
    figure: reader.readString(),
    memberSince: reader.readString(),
  };
  return { ...member, invitationId: member.role === INVITED_ROLE ? reader.readInteger() : 0 };
};
