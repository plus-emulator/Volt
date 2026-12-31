import type { GroupInvitationAnswer, GroupInvitationChange, GroupInvitationPolicyShownPacket } from '@volt/protocol';
import type { Announcements, GroupInvitations, GroupNews, Groups } from '@volt/world';
import { GROUP_INVITATION_POLICIES } from './group-numbers.ts';

export interface InvitationsWorld {
  readonly announcements: Announcements;
  readonly groupInvitations: GroupInvitations;
  readonly groups: Groups;
}

export const SUCCEEDED = 0;
const DECLINE_ALL = 3;

export const announceGroupNews = ({ announcements }: Pick<InvitationsWorld, 'announcements'>, news: GroupNews): void =>
  announcements.add({ kind: 'group', news });

export const applyInvitationChange = (
  world: InvitationsWorld,
  { added, invitationCount, invitationId }: GroupInvitationChange,
): void => {
  world.groups.countInvitations(invitationCount);
  if (!added) {
    world.groupInvitations.withdraw(invitationId);
    return;
  }
  const { group, roomId } = added;
  const { badge, description, name: groupName } = group;
  const isAsked = roomId > 0 && world.groupInvitations.ask({ id: invitationId, roomId, groupName, description, badge });
  if (!isAsked) announceGroupNews(world, { kind: 'invited' });
};

const finishDecliningAll = (world: InvitationsWorld, result: number): void => {
  world.groupInvitations.finishDecliningAll(result === SUCCEEDED);
  announceGroupNews(world, result === SUCCEEDED ? { kind: 'allDeclined' } : { kind: 'answerRefused', reason: result });
};

export const applyInvitationAnswer = (world: InvitationsWorld, answer: GroupInvitationAnswer): void => {
  const { action, invitationCount, invitationId, isKept, result } = answer;
  if (invitationCount !== undefined) world.groups.countInvitations(invitationCount);
  if (action === DECLINE_ALL) {
    finishDecliningAll(world, result);
    return;
  }
  const isShown = isKept && world.groupInvitations.asking?.id === invitationId;
  if (isKept) world.groupInvitations.refuse(invitationId, result);
  else world.groupInvitations.withdraw(invitationId);
  if (result !== SUCCEEDED && !isShown) announceGroupNews(world, { kind: 'answerRefused', reason: result });
};

export const applyInvitationPolicy = (
  world: InvitationsWorld,
  { policy, result }: GroupInvitationPolicyShownPacket,
): void => {
  world.groupInvitations.showPolicy(GROUP_INVITATION_POLICIES[policy] ?? 'friends');
  if (result !== SUCCEEDED) announceGroupNews(world, { kind: 'answerRefused', reason: result });
};
