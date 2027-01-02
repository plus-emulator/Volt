import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const RoomCategoryPanel = lazy(() => import('../room-category-panel/room-category-panel.tsx'), {
  export: 'RoomCategoryPanel',
});

export const OpenRoomCategory = (props: {
  readonly controls: Pick<HotelControls, 'navigator' | 'ownership' | 'room'>;
}) => {
  const currentRoomId = followSource(props.controls.room, (source) => source.visit.roomId);
  const wantedRoomId = followSource(props.controls.ownership.ownership, (source) => source.uncategorizedRoomId);
  const roomId = () => (wantedRoomId() === currentRoomId() ? wantedRoomId() : undefined);
  return (
    <LoadedPanel when={roomId()}>
      {(shownId) => <RoomCategoryPanel roomId={shownId()} controls={props.controls} />}
    </LoadedPanel>
  );
};
