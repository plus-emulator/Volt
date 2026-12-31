import type { GroupControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Forums, GroupInvitations, Groups, OpenForum, OpenGroup } from '@volt/world';
import type { GroupBadgeComposer } from './group-badge-composer.ts';
import type { RoomStage } from './room-stage.ts';

interface GroupSources {
  readonly forums: Forums;
  readonly groupInvitations: GroupInvitations;
  readonly groups: Groups;
  readonly openForum: OpenForum;
  readonly openGroup: OpenGroup;
  readonly session: HotelSession;
  readonly badgeComposer: GroupBadgeComposer;
  readonly imageUrl: string;
  readonly habboPagesUrl?: string;
  readonly stage: Pick<RoomStage, 'links'>;
}

export const createGroupControls = ({
  badgeComposer,
  forums,
  groupInvitations,
  groups,
  habboPagesUrl,
  imageUrl,
  openForum,
  openGroup,
  session,
  stage,
}: GroupSources): GroupControls => ({
  groups,
  openGroup,
  invitations: groupInvitations,
  commands: session.panelCommands.groups,
  members: session.panelCommands.members,
  forums: {
    forums,
    openForum,
    commands: session.panelCommands.forums,
    openHelp: habboPagesUrl ? () => stage.links.follow('habbopages/forums') : undefined,
  },
  loadBadgeKit: badgeComposer.loadBadgeKit,
  locateImage: (path) => `${imageUrl}/${path}`,
});
