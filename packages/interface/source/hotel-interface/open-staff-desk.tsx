import { lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const StaffPanel = lazy(() => import('../staff-panel/staff-panel.tsx'), { export: 'StaffPanel' });

export const OpenStaffDesk = (props: HotelControls) => {
  const page = followSource(props.staff.desk, (desk) => desk.page);
  return (
    <Loading>
      <Show when={page()}>
        {(shown) => <StaffPanel page={shown()} controls={props} onEnterRoom={props.navigation.enterRoom} />}
      </Show>
    </Loading>
  );
};
