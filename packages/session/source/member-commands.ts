import {
  encodeAcceptGroupMember,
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
} from '@volt/protocol/panel-packets.ts';
import type { GroupInvitationPolicy, GroupInvitations, MemberSearch, OpenGroup } from '@volt/world';
import { GROUP_INVITATION_POLICIES, MEMBER_FILTERS } from './group-numbers.ts';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const ACCEPT = 0;
const DECLINE = 1;

interface MemberWorld {
  readonly groupInvitations: GroupInvitations;
  readonly openGroup: OpenGroup;
}

export class MemberCommands {
  static readonly follow = createPanelApplier<MemberCommands>({
    groupMemberChanged: (members) => members.#searchAgain(),
    groupMemberRemoved: (members) => members.#searchAgain(),
    groupMemberRefused: (members) => members.#searchAgain(),
    groupMembershipRequested: (members) => members.#searchAgain(),
    groupInvitationAnswered: (members) => members.#searchAgain(),
    groupInvitationSent: (members) => members.#searchAgain(),
  });
  readonly #invitations: GroupInvitations;
  readonly #openGroup: OpenGroup;
  readonly #send: PacketSender;

  constructor({ groupInvitations, openGroup }: MemberWorld, send: PacketSender) {
    this.#invitations = groupInvitations;
    this.#openGroup = openGroup;
    this.#send = send;
  }

  readonly search = (search: MemberSearch): void => {
    const { filter, groupId, pageNumber, query } = search;
    this.#openGroup.searchMembers({ filter, groupId, pageNumber, query });
    this.#send(encodeRequestGroupMembers({ groupId, pageNumber, query, filter: MEMBER_FILTERS.indexOf(filter) }));
  };

  readonly accept = (groupId: number, accountId: number): void => {
    this.#send(encodeAcceptGroupMember({ groupId, accountId }));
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
    this.#openGroup.askRemoval({ groupId, accountId });
    this.#send(encodeCountMemberFurniture({ groupId, accountId }));
  };

  readonly remove = (groupId: number, accountId: number): void => {
    this.#openGroup.forgetRemoval();
    this.#send(encodeRemoveGroupMember({ groupId, accountId }));
  };

  readonly inviteFriend = (groupId: number, accountId: number): void => {
    this.#openGroup.followInvitation(groupId, accountId, 'sending');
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
    const { memberPage } = this.#openGroup;
    if (memberPage) this.search(memberPage);
  }
}
