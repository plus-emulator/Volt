import type { GroupControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Forums, Groups, Navigator, OpenForum, OpenGroup } from '@volt/world';
import type { GroupBadgeComposer } from './group-badge-composer.ts';
import type { RoomStage } from './room-stage.ts';

interface GroupSources {
  readonly forums: Forums;
  readonly groups: Groups;
  readonly navigator: Navigator;
  readonly openForum: OpenForum;
  readonly openGroup: OpenGroup;
  readonly session: HotelSession;
  readonly badgeComposer: GroupBadgeComposer;
  readonly imageUrl: string;
  readonly stage: RoomStage;
}

export const createGroupControls = ({
  badgeComposer,
  forums,
  groups,
  imageUrl,
  navigator,
  openForum,
  openGroup,
  session,
  stage,
}: GroupSources): GroupControls => ({
  groups,
  openGroup,
  commands: session.community.groups,
  members: session.community.members,
  forums: { forums, openForum, commands: session.community.forums },
  loadBadgeKit: badgeComposer.loadBadgeKit,
  startCreatingRoom: () => {
    navigator.startCreating();
    stage.openPanel('navigator');
  },
  locateImage: (path) => `${imageUrl}/${path}`,
});
