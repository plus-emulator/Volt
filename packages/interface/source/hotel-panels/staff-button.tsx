import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { StaffControls } from '../staff-controls.ts';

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
      <PushButton isPressed={isOpen()} onPress={toggle}>
        Staff
        <CountBadge count={untakenCount()} label="reports that nobody handles" />
      </PushButton>
    </Show>
  );
};
