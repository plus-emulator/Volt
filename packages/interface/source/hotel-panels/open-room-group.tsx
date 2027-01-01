import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const RoomGroupBox = lazy(() => import('../room-group-box/room-group-box.tsx'), { export: 'RoomGroupBox' });

export const OpenRoomGroup = (props: { readonly controls: Pick<HotelControls, 'groups' | 'locateImage' | 'room'> }) => {
  const groupId = followSource(props.controls.room, ({ policies }) => policies.group?.id);
  return (
    <LoadedPanel isKeyed when={groupId()}>
      {(id) => <RoomGroupBox groupId={id()} controls={props.controls} />}
    </LoadedPanel>
  );
};
