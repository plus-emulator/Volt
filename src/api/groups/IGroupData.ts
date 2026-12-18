import { GroupBadgePart } from './GroupBadgePart';

export interface IGroupData {
    groupId: number;
    groupName: string;
    groupDescription: string;
    groupHomeroomId: number;
    groupState: number;
    groupCanMembersDecorate: boolean;
    groupMembersCount?: number;
    groupColors: number[];
    groupBadgeParts: GroupBadgePart[];
}
