import type {
  BadgeKit,
  GroupInvitationPolicy,
  GroupInvitations,
  GroupManagement,
  Groups,
  GroupSearch,
  MemberSearch,
  NewGroup,
  OpenGroup,
  WantedMembers,
} from '@volt/world';
import type { ForumControls } from './forum-controls.ts';

interface GroupCommands {
  readonly open: (groupId: number) => void;
  readonly openMembers: (wanted: WantedMembers) => void;
  readonly openManagement: (groupId: number) => void;
  readonly openInvitation: (groupId: number) => void;
  readonly describe: (groupId: number) => void;
  readonly followRoomGroup: (groupId: number | undefined) => void;
  readonly search: (search: GroupSearch) => void;
  readonly requestOwn: () => void;
  readonly requestRoomBadges: () => void;
  readonly prepareFounding: () => void;
  readonly found: (group: NewGroup) => void;
  readonly join: (groupId: number) => void;
  readonly changeFavourite: (groupId: number, isFavourite: boolean) => void;
  readonly requestManagement: (groupId: number) => void;
  readonly change: (group: GroupManagement) => void;
  readonly delete: (groupId: number) => void;
}

interface MemberCommands {
  readonly search: (search: MemberSearch) => void;
  readonly accept: (groupId: number, accountId: number) => void;
  readonly decline: (groupId: number, accountId: number) => void;
  readonly promote: (groupId: number, accountId: number) => void;
  readonly demote: (groupId: number, accountId: number) => void;
  readonly askRemoval: (groupId: number, accountId: number) => void;
  readonly remove: (groupId: number, accountId: number) => void;
  readonly inviteFriend: (groupId: number, accountId: number) => void;
  readonly inviteAvatar: (accountId: number) => void;
  readonly cancelInvitation: (groupId: number, invitationId: number) => void;
  readonly answerInvitation: (invitationId: number, isAccepted: boolean) => void;
  readonly declineAllInvitations: () => void;
  readonly requestInvitationPolicy: () => void;
  readonly changeInvitationPolicy: (policy: GroupInvitationPolicy) => void;
}

export interface GroupControls {
  readonly groups: Groups;
  readonly openGroup: OpenGroup;
  readonly invitations: GroupInvitations;
  readonly commands: GroupCommands;
  readonly members: MemberCommands;
  readonly forums: ForumControls;
  readonly loadBadgeKit: () => Promise<BadgeKit>;
  readonly locateImage: (path: string) => string;
}
