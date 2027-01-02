import type { GroupControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Forums, GroupInvitations, GroupMembers, Groups, OpenForum } from '@volt/world';
import type { GroupBadgeComposer } from '../room-view/group-badge-composer.ts';
import type { RoomStage } from './room-stage.ts';

interface GroupSources {
  readonly forums: Forums;
  readonly groupInvitations: GroupInvitations;
  readonly groupMembers: GroupMembers;
  readonly groups: Groups;
  readonly openForum: OpenForum;
  readonly session: HotelSession;
  readonly badgeComposer: GroupBadgeComposer;
  readonly stage: Pick<RoomStage, 'forumWindow' | 'groupWindows'>;
  readonly hasGroupBlocking?: boolean;
}

export const createGroupControls = ({
  badgeComposer,
  forums,
  groupInvitations,
  groupMembers,
  groups,
  hasGroupBlocking = false,
  openForum,
  session,
  stage,
}: GroupSources): GroupControls => ({
  groupMembers,
  groups,
  windows: stage.groupWindows,
  invitations: groupInvitations,
  commands: session.panelCommands.groups,
  members: session.panelCommands.members,
  hasBlocking: hasGroupBlocking,
  forums: {
    forums,
    openForum,
    commands: session.panelCommands.forums,
    forumWindow: stage.forumWindow,
  },
  loadBadgeKit: badgeComposer.loadBadgeKit,
});
