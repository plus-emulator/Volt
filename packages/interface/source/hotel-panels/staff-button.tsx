import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { StaffControls } from '../staff-controls.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';

interface StaffButtonProps {
  readonly player: Player;
  readonly staff: StaffControls;
}

export const StaffButton = (props: StaffButtonProps) => {
  const { desk } = props.staff;
  const isStaff = followSource(props.player, ({ permissions }) => permissions.has('moderation.tool'));
  const isOpen = followSource(desk, ({ page }) => page !== undefined);
  const untakenCount = followSource(
    desk,
    ({ reportsById }) => [...reportsById.values()].filter(({ handler }) => !handler).length,
  );
  const toggle = (): void => (isOpen() ? desk.close() : desk.open({ kind: 'reports' }));
  return (
    <Show when={isStaff()}>
      <ToolbarButton icon={<ArtIcon name="staff" title="Staff" />} title="Staff" isPressed={isOpen()} onPress={toggle}>
        <CountBadge count={untakenCount()} label="reports that nobody handles" />
      </ToolbarButton>
    </Show>
  );
};
