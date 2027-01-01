import { followGroupDetails } from '../follow-group-details.ts';
import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface FurnitureGroupProps {
  readonly groupId: number;
  readonly controls: GroupControls;
}

export const FurnitureGroup = (props: FurnitureGroupProps) => {
  const readText = useWindowTexts();
  const details = followGroupDetails(props.controls, () => props.groupId);
  return (
    <GroupBadgeButton
      groupId={props.groupId}
      label={readText('infostand.group.link.tooltip')}
      tooltip={readText('infostand.group.link.tooltip')}
      controls={props.controls}
    >
      {details()?.name}
    </GroupBadgeButton>
  );
};
