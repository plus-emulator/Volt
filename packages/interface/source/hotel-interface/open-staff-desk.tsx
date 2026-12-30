import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const StaffWindows = lazy(() => import('../staff-panel/staff-windows.tsx'), { export: 'StaffWindows' });

export const OpenStaffDesk = (props: HotelControls) => {
  const isOpen = followSource(props.staff.desk, (desk) => desk.windows.length > 0);
  return (
    <LoadedPanel when={isOpen()}>
      <StaffWindows controls={props} onEnterRoom={props.navigation.enterRoom} />
    </LoadedPanel>
  );
};
