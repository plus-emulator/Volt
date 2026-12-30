import type { GroupControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Forums, Groups, OpenForum, OpenGroup } from '@volt/world';
import type { GroupBadgeComposer } from './group-badge-composer.ts';

interface GroupSources {
  readonly forums: Forums;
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
  groups,
  imageUrl,
  openForum,
  openGroup,
  session,
}: GroupSources): GroupControls => ({
  groups,
  openGroup,
  commands: session.community.groups,
  members: session.community.members,
  forums: { forums, openForum, commands: session.community.forums },
  loadBadgeKit: badgeComposer.loadBadgeKit,
  locateImage: (path) => `${imageUrl}/${path}`,
});
