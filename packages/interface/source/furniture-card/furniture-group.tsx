import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface FurnitureGroupProps {
  readonly groupId: number;
  readonly controls: GroupControls;
}

export const FurnitureGroup = (props: FurnitureGroupProps) => {
  const readText = useWindowTexts();
  return (
    <GroupBadgeButton
      groupId={props.groupId}
      title={readText('infostand.group.link.tooltip')}
      controls={props.controls}
    >
      {readText('tooltip.groupinfo')}
    </GroupBadgeButton>
  );
};
