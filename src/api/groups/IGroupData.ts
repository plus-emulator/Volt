import { GroupBadgePart } from './GroupBadgePart';

export interface IGroupData {
    groupId: number;
    groupName: string;
    groupDescription: string;
    groupHomeroomId: number;
    groupState: number;
    groupCanMembersDecorate: boolean;
    groupAllowsPrivateInvitations: boolean;
    groupMembersCount?: number;
    /** The badge the group had when the window opened. */
    groupBadgeCode?: string;
    groupColors: number[];
    groupBadgeParts: GroupBadgePart[];
}
