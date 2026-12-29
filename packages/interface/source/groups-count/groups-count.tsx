import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';

interface GroupsCountProps {
  readonly controls: GroupControls;
}

export const GroupsCount = (props: GroupsCountProps) => {
  const invitationCount = followSource(props.controls.groups, (groups) => groups.invitationCount);
  return <CountBadge count={invitationCount()} label="group invitations" />;
};
