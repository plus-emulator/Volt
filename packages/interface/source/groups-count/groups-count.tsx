import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';

interface GroupsCountProps {
  readonly controls: GroupControls;
}

export const GroupsCount = (props: GroupsCountProps) => {
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
  const unreadForumCount = followSource(props.controls.forums.forums, (forums) => forums.unreadCount);
  return <CountBadge count={invitationCount() + unreadForumCount()} label="group invitations and unread forums" />;
};
