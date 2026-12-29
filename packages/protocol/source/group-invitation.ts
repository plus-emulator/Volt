import { readGroupSummary } from './group-summary.ts';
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

export interface GroupInvitationChange {
  readonly invitationCount: number;
  readonly newGroupName: string | undefined;
}

export const readGroupInvitationAnswer = (reader: PacketReader): GroupInvitationAnswer => ({
  invitationId: reader.readInteger(),
  groupId: reader.readInteger(),
  action: reader.readInteger(),
  result: reader.readInteger(),
  isKept: reader.readBoolean(),
  invitationCount: reader.readBoolean() ? reader.readInteger() : undefined,
});

const readInvitingGroupName = (reader: PacketReader): string => {
  reader.readInteger();
  return readGroupSummary(reader).name;
};

export const readGroupInvitationChange = (reader: PacketReader): GroupInvitationChange => {
  const isAdded = reader.readInteger() === ADDED;
  reader.readInteger();
  reader.readInteger();
  return {
    invitationCount: reader.readInteger(),
    newGroupName: isAdded ? readInvitingGroupName(reader) : undefined,
  };
};
