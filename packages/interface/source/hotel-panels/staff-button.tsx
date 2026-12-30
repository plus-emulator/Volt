import type { Player } from '@volt/world';
import { type Component, type ComponentProps, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { StaffControls } from '../staff-controls.ts';
import type { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';

interface StaffButtonProps {
  readonly button: Component<ComponentProps<typeof ToolbarButton>>;
  readonly player: Player;
  readonly staff: StaffControls;
}

export const StaffButton = (props: StaffButtonProps) => {
  const { desk } = props.staff;
  const isStaff = followSource(props.player, ({ permissions }) => permissions.has('moderation.tool'));
  const isOpen = () => props.staff.windows.shown().length > 0;
  const untakenCount = followSource(
    desk,
    ({ reportsById }) => [...reportsById.values()].filter(({ handler }) => !handler).length,
  );
  const toggle = (): void => (isOpen() ? props.staff.windows.close() : props.staff.windows.open({ kind: 'start' }));
  return (
    <Show when={isStaff()}>
      <props.button icon={<ArtIcon name="staff" title="Staff" />} title="Staff" isPressed={isOpen()} onPress={toggle}>
        <CountBadge count={untakenCount()} label="reports that nobody handles" />
      </props.button>
    </Show>
  );
};
