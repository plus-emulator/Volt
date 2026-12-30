import { type GroupSummary, readGroupSummary } from './group-summary.ts';
import type { PacketReader } from './packet-reader.ts';

const INVITATIONS_LIST = 3;
const TRENDING_LIST = 4;
const NEW_LIST = 5;

interface ListedGroup extends GroupSummary {
  readonly invitationId: number;
  readonly inviterId: number;
  readonly inviterName: string;
  readonly creationDate: string;
}

export interface GroupList {
  readonly requestId: number;
  readonly result: number;
  readonly listNumber: number;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly query: string;
  readonly groupCount: number;
  readonly groups: readonly ListedGroup[];
}

const readListedGroup = (reader: PacketReader, listNumber: number): ListedGroup => {
  const group = { ...readGroupSummary(reader), invitationId: 0, inviterId: 0, inviterName: '', creationDate: '' };
  if (listNumber === TRENDING_LIST) reader.readInteger();
  if (listNumber === NEW_LIST) return { ...group, creationDate: reader.readString() };
  if (listNumber !== INVITATIONS_LIST) return group;
  const invitationId = reader.readInteger();
  const inviterId = reader.readInteger();
  return { ...group, invitationId, inviterId, inviterName: reader.readString() };
};

export const readGroupList = (reader: PacketReader): GroupList => {
  const request = {
    requestId: reader.readInteger(),
    result: reader.readInteger(),
    listNumber: reader.readInteger(),
    pageNumber: reader.readInteger(),
    pageSize: reader.readInteger(),
    query: reader.readString(),
  };
  return {
    ...request,
    groupCount: reader.readInteger(),
    groups: reader.readList((entry) => readListedGroup(entry, request.listNumber)),
  };
};
