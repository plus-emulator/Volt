import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const StaffPanel = lazy(() => import('../staff-panel/staff-panel.tsx'), { export: 'StaffPanel' });

export const OpenStaffDesk = (props: HotelControls) => {
  const page = followSource(props.staff.desk, (desk) => desk.page);
  return (
    <LoadedPanel>
      <Show when={page()}>
        {(shown) => <StaffPanel page={shown()} controls={props} onEnterRoom={props.navigation.enterRoom} />}
      </Show>
    </LoadedPanel>
  );
};
