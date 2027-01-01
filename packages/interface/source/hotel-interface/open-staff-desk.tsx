import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const StaffWindows = lazy(() => import('../staff-panel/staff-windows.tsx'), { export: 'StaffWindows' });

export const OpenStaffDesk = (props: {
  readonly controls: Pick<HotelControls, 'navigator' | 'player' | 'room' | 'safety' | 'selection' | 'staff'>;
}) => {
  const isOpen = () => props.controls.staff.windows.shown().length > 0;
  return (
    <LoadedPanel when={isOpen()}>
      <StaffWindows controls={props.controls} />
    </LoadedPanel>
  );
};
