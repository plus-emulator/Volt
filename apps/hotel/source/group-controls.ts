import type { GroupControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Groups, OpenGroup } from '@volt/world';
import type { GroupBadgeComposer } from './group-badge-composer.ts';
import { paintImage } from './paint-image.ts';

interface GroupSources {
  readonly groups: Groups;
  readonly openGroup: OpenGroup;
  readonly session: HotelSession;
  readonly badgeComposer: GroupBadgeComposer;
}

export const createGroupControls = ({ badgeComposer, groups, openGroup, session }: GroupSources): GroupControls => ({
  groups,
  openGroup,
  commands: session.groups,
  members: session.members,
  loadBadgeKit: badgeComposer.loadBadgeKit,
  loadBadgeImage: async (code) => paintImage(await badgeComposer.compose(code)),
});
