import type { GroupControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Forums, Groups, OpenForum, OpenGroup } from '@volt/world';
import type { GroupBadgeComposer } from './group-badge-composer.ts';
import { keepText } from './keep-loaded.ts';
import { readMessageTexts } from './message-texts.ts';

interface GroupSources {
  readonly forums: Forums;
  readonly groups: Groups;
  readonly openForum: OpenForum;
  readonly openGroup: OpenGroup;
  readonly session: HotelSession;
  readonly badgeComposer: GroupBadgeComposer;
  readonly assetUrl: string;
  readonly imageUrl: string;
}

export const createGroupControls = ({
  assetUrl,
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
  loadTexts: keepText(`${assetUrl}/packed/group-texts.txt`, readMessageTexts),
  locateImage: (path) => `${imageUrl}/${path}`,
});
