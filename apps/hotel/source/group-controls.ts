import type { GroupControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Forums, GroupInvitations, Groups, OpenForum, OpenGroup } from '@volt/world';
import type { GroupBadgeComposer } from './group-badge-composer.ts';

interface GroupSources {
  readonly forums: Forums;
  readonly groupInvitations: GroupInvitations;
  readonly groups: Groups;
  readonly openForum: OpenForum;
  readonly openGroup: OpenGroup;
  readonly session: HotelSession;
  readonly badgeComposer: GroupBadgeComposer;
  readonly imageUrl: string;
}

export const createGroupControls = ({
  badgeComposer,
  forums,
  groupInvitations,
  groups,
  imageUrl,
  openForum,
  openGroup,
  session,
}: GroupSources): GroupControls => ({
  groups,
  openGroup,
  invitations: groupInvitations,
  commands: session.panelCommands.groups,
  members: session.panelCommands.members,
  forums: { forums, openForum, commands: session.panelCommands.forums },
  loadBadgeKit: badgeComposer.loadBadgeKit,
  locateImage: (path) => `${imageUrl}/${path}`,
});
