import type { BadgePiece } from './group-badge.ts';

export type GroupRole = 'none' | 'requested' | 'invited' | 'member' | 'administrator' | 'owner';

export type GroupAccess = 'open' | 'request' | 'closed';

export interface RoomGroup {
  readonly id: number;
  readonly name: string;
  readonly badge: string;
}

export interface GroupLook {
  readonly id: number;
  readonly badge: string;
  readonly firstColor: string;
  readonly secondColor: string;
}

export interface GroupDetails extends RoomGroup {
  readonly description: string;
  readonly role: GroupRole;
  readonly access: GroupAccess;
  readonly roomId: number;
  readonly roomName: string;
  readonly ownerName: string;
  readonly foundedOn: Date | undefined;
  readonly memberCount: number;
  readonly capacity: number;
  readonly requestCount: number;
  readonly isFavourite: boolean;
  readonly canMembersDecorate: boolean;
  readonly canInvite: boolean;
  readonly hasForum: boolean;
}

export interface GroupDraft {
  readonly name: string;
  readonly description: string;
  readonly badgePieces: readonly BadgePiece[];
  readonly firstColorId: number;
  readonly secondColorId: number;
}

export interface GroupManagement extends GroupDraft {
  readonly groupId: number;
  readonly access: GroupAccess;
  readonly canMembersDecorate: boolean;
  readonly canAdministratorsInvite: boolean;
}

interface FoundingRoom {
  readonly id: number;
  readonly name: string;
  readonly hasRightsHolders: boolean;
}

export interface FoundingOptions {
  readonly price: number;
  readonly rooms: readonly FoundingRoom[];
  readonly badgePieces: readonly BadgePiece[];
}

export interface NewGroup extends GroupDraft {
  readonly roomId: number;
}

export interface GroupMember {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly role: GroupRole;
  readonly memberSince: string;
  readonly invitationId: number;
}

export type MemberFilter = 'everyone' | 'administrators' | 'requested' | 'invited';

export interface WantedMembers {
  readonly groupId: number;
  readonly filter: MemberFilter;
}

export type WantedGroupPart =
  | { readonly groupId: number; readonly part: 'summary' | 'management' | 'invitation' }
  | (WantedMembers & { readonly part: 'members' });

export interface MemberSearch {
  readonly groupId: number;
  readonly filter: MemberFilter;
  readonly query: string;
  readonly pageNumber: number;
}

export interface MemberPage extends MemberSearch {
  readonly members: readonly GroupMember[];
  readonly matchCount: number;
  readonly pageCount: number;
}

export interface AskedRemoval {
  readonly groupId: number;
  readonly accountId: number;
}

export interface MemberRemoval extends AskedRemoval {
  readonly furnitureCount: number;
}

export type GroupListName = 'joined' | 'owned' | 'administered' | 'invitations' | 'popular' | 'newest';

export const GROUP_ORDERS = [
  'name',
  'nameReversed',
  'joinedFirst',
  'joinedLast',
  'mostMembers',
  'fewestMembers',
] as const;

export type GroupOrder = (typeof GROUP_ORDERS)[number];

export interface GroupSearch {
  readonly list: GroupListName;
  readonly query: string;
  readonly order: GroupOrder;
  readonly pageNumber: number;
}

export interface ListedGroup extends RoomGroup {
  readonly description: string;
  readonly memberCount: number;
  readonly role: GroupRole;
  readonly roomId: number;
  readonly invitationId: number;
  readonly inviterId: number;
  readonly inviterName: string;
  readonly creationDate: string;
}

export interface GroupPage extends Omit<GroupSearch, 'order'> {
  readonly groups: readonly ListedGroup[];
  readonly groupCount: number;
  readonly pageCount: number;
  readonly refusal: number | undefined;
}

export interface RoomGroupInvitation {
  readonly id: number;
  readonly roomId: number;
  readonly groupName: string;
  readonly description: string;
  readonly badge: string;
}

export type GroupInvitationPolicy = 'friends' | 'relationships' | 'nobody';

export type InvitationProgress = 'sending' | 'sent';

export type GroupNews =
  | { readonly kind: 'invited' | 'invitationSent' | 'allDeclined' | 'clubNeeded' }
  | { readonly kind: 'membershipRequested'; readonly playerName: string }
  | { readonly kind: 'answerRefused' | 'invitationRefused'; readonly reason: number };
