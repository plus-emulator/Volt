import { type Component, type ComponentProps, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';

interface StaffButtonProps {
  readonly controls: Pick<HotelControls, 'player' | 'staff'>;
  readonly button: Component<ComponentProps<typeof ToolbarButton>>;
}

export const StaffButton = (props: StaffButtonProps) => {
  const { desk } = props.controls.staff;
  const isStaff = followSource(props.controls.player, ({ permissions }) => permissions.has('moderation.tool'));
  const isOpen = () => props.controls.staff.windows.shown().length > 0;
  const untakenCount = followSource(
    desk,
    ({ reportsById }) => [...reportsById.values()].filter(({ handler }) => !handler).length,
  );
  const toggle = (): void =>
    isOpen() ? props.controls.staff.windows.close() : props.controls.staff.windows.open({ kind: 'start' });
  return (
    <Show when={isStaff()}>
      <props.button
        icon={<ArtIcon name="staff" title="Staff" />}
        iconAt={[6, 5]}
        title="Staff"
        isPressed={isOpen()}
        onPress={toggle}
      >
        <CountBadge count={untakenCount()} label="reports that nobody handles" />
      </props.button>
    </Show>
  );
};
