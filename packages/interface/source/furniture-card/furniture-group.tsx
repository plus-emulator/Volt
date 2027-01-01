import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface FurnitureGroupProps {
  readonly groupId: number;
  readonly controls: GroupControls;
}

export const FurnitureGroup = (props: FurnitureGroupProps) => {
  const readText = useWindowTexts();
  const { commands, groups } = props.controls;
  const described = followSource(groups, (source) => source.described);
  const name = () => (described()?.id === props.groupId ? described()?.name : '');
  createEffect(() => props.groupId, commands.describe);
  return (
    <GroupBadgeButton
      groupId={props.groupId}
      label={readText('infostand.group.link.tooltip')}
      tooltip={readText('infostand.group.link.tooltip')}
      controls={props.controls}
    >
      {name()}
    </GroupBadgeButton>
  );
};
