import {
  encodeAcceptGroupMember,
  encodeAcceptGroupRequests,
  encodeAnswerGroupInvitation,
  encodeCancelGroupInvitation,
  encodeChangeGroupInvitationPolicy,
  encodeCountMemberFurniture,
  encodeDeclineGroupInvitations,
  encodeDeclineGroupMember,
  encodeDemoteGroupMember,
  encodeInviteAvatarToGroup,
  encodeInviteFriendToGroup,
  encodePromoteGroupMember,
  encodeRemoveGroupMember,
  encodeRequestGroupInvitationPolicy,
  encodeRequestGroupMembers,
  encodeUnblockGroupMember,
} from '@volt/protocol/panel-packets.ts';
import type { MemberFurnitureCountedPacket } from '@volt/protocol';
import type {
  GroupInvitationPolicy,
  GroupInvitations,
  GroupMembers,
  MemberRemoval,
  MemberSearch,
  QuietPlace,
} from '@volt/world';
import { GROUP_INVITATION_POLICIES, MEMBER_FILTERS } from './group-numbers.ts';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const ACCEPT = 0;
const DECLINE = 1;

interface MemberWorld {
  readonly groupInvitations: GroupInvitations;
  readonly groupMembers: GroupMembers;
}

export class MemberCommands {
  static readonly follow = createPanelApplier<MemberCommands>({
    groupMemberChanged: (members) => members.#searchAgain(),
    groupMemberRemoved: (members) => members.#searchAgain(),
    groupMemberRefused: (members) => members.#searchAgain(),
    groupMembershipRequested: (members) => members.#searchAgain(),
    groupInvitationAnswered: (members) => members.#searchAgain(),
    groupInvitationSent: (members) => members.#searchAgain(),
    memberFurnitureCounted: (members, packet) => members.#countRemoval(packet),
  });
  readonly #invitations: GroupInvitations;
  readonly #groupMembers: GroupMembers;
  readonly #send: PacketSender;
  #lastSearch: MemberSearch | undefined;
  #askedRemoval: Omit<MemberRemoval, 'furnitureCount'> | undefined;

  constructor({ groupInvitations, groupMembers }: MemberWorld, send: PacketSender) {
    this.#invitations = groupInvitations;
    this.#groupMembers = groupMembers;
    this.#send = send;
  }

  readonly search = (search: MemberSearch): void => {
    const { filter, groupId, pageNumber, query } = search;
    this.#lastSearch = search;
    this.#send(encodeRequestGroupMembers({ groupId, pageNumber, query, filter: MEMBER_FILTERS.indexOf(filter) }));
  };

  readonly stopFollowing = (): void => {
    this.#lastSearch = undefined;
    this.#groupMembers.forget();
  };

  readonly accept = (groupId: number, accountId: number): void => {
    this.#send(encodeAcceptGroupMember({ groupId, accountId }));
  };

  readonly acceptAll = (groupId: number): void => {
    this.#send(encodeAcceptGroupRequests({ groupId }));
  };

  readonly decline = (groupId: number, accountId: number): void => {
    this.#send(encodeDeclineGroupMember({ groupId, accountId }));
  };

  readonly promote = (groupId: number, accountId: number): void => {
    this.#send(encodePromoteGroupMember({ groupId, accountId }));
  };

  readonly demote = (groupId: number, accountId: number): void => {
    this.#send(encodeDemoteGroupMember({ groupId, accountId }));
  };

  readonly askRemoval = (groupId: number, accountId: number): void => {
    this.#askedRemoval = { groupId, accountId };
    this.#send(encodeCountMemberFurniture({ groupId, accountId }));
  };

  readonly remove = (groupId: number, accountId: number): void => {
    this.#send(encodeRemoveGroupMember({ groupId, accountId, isBlocking: false }));
  };

  readonly block = (groupId: number, accountId: number): void => {
    this.#send(encodeRemoveGroupMember({ groupId, accountId, isBlocking: true }));
  };

  readonly unblock = (groupId: number, accountId: number): void => {
    this.#send(encodeUnblockGroupMember({ groupId, accountId }));
  };

  readonly inviteFriend = (groupId: number, accountId: number): void => {
    this.#groupMembers.followInvitation(groupId, accountId, 'sending');
    this.#send(encodeInviteFriendToGroup({ groupId, accountId }));
  };

  readonly inviteAvatar = (accountId: number): void => {
    this.#send(encodeInviteAvatarToGroup({ accountId }));
  };

  readonly cancelInvitation = (groupId: number, invitationId: number): void => {
    this.#send(encodeCancelGroupInvitation({ groupId, invitationId }));
  };

  readonly answerInvitation = (invitationId: number, isAccepted: boolean): void => {
    this.#invitations.followAnswer(invitationId);
    this.#send(encodeAnswerGroupInvitation({ invitationId, answer: isAccepted ? ACCEPT : DECLINE }));
  };

  readonly postponeInvitation = (): void => this.#invitations.postpone();

  readonly quietInvitations = (place: QuietPlace | undefined): void => this.#invitations.keepQuiet(place);

  readonly declineAllInvitations = (): void => {
    this.#invitations.startDecliningAll();
    this.#send(encodeDeclineGroupInvitations());
  };

  readonly requestInvitationPolicy = (): void => {
    this.#invitations.awaitPolicy();
    this.#send(encodeRequestGroupInvitationPolicy());
  };

  readonly changeInvitationPolicy = (policy: GroupInvitationPolicy): void => {
    this.#invitations.awaitPolicy();
    this.#send(encodeChangeGroupInvitationPolicy({ policy: GROUP_INVITATION_POLICIES.indexOf(policy) }));
  };

  #searchAgain(): void {
    if (this.#lastSearch) this.search(this.#lastSearch);
  }

  #countRemoval({ accountId, furnitureCount }: MemberFurnitureCountedPacket): void {
    if (this.#askedRemoval?.accountId !== accountId) return;
    this.#groupMembers.countRemoval({ ...this.#askedRemoval, furnitureCount });
  }
}
