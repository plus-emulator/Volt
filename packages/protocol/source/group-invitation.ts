import { type GroupSummary, readGroupSummary } from './group-summary.ts';
import type { PacketReader } from './packet-reader.ts';

const ADDED = 0;

export interface GroupInvitationAnswer {
  readonly invitationId: number;
  readonly groupId: number;
  readonly action: number;
  readonly result: number;
  readonly isKept: boolean;
  readonly invitationCount: number | undefined;
}

interface NewGroupInvitation {
  readonly roomId: number;
  readonly group: GroupSummary;
}

export interface GroupInvitationChange {
  readonly invitationId: number;
  readonly invitationCount: number;
  readonly added: NewGroupInvitation | undefined;
}

export const readGroupInvitationAnswer = (reader: PacketReader): GroupInvitationAnswer => ({
  invitationId: reader.readInteger(),
  groupId: reader.readInteger(),
  action: reader.readInteger(),
  result: reader.readInteger(),
  isKept: reader.readBoolean(),
  invitationCount: reader.readBoolean() ? reader.readInteger() : undefined,
});

export const readGroupInvitationChange = (reader: PacketReader): GroupInvitationChange => {
  const isAdded = reader.readInteger() === ADDED;
  const invitationId = reader.readInteger();
  reader.readInteger();
  const invitationCount = reader.readInteger();
  const added = isAdded ? { roomId: reader.readInteger(), group: readGroupSummary(reader) } : undefined;
  return { invitationId, invitationCount, added };
};
