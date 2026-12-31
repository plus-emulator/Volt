import type { Room } from '@volt/world';
import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const RoomGroupBox = lazy(() => import('../room-group-box/room-group-box.tsx'), { export: 'RoomGroupBox' });

interface OpenRoomGroupProps {
  readonly groups: GroupControls;
  readonly room: Room;
}

export const OpenRoomGroup = (props: OpenRoomGroupProps) => {
  const groupId = followSource(props.room, ({ policies }) => policies.group?.id);
  return (
    <LoadedPanel isKeyed when={groupId()}>
      {(id) => <RoomGroupBox groupId={id()} controls={props.groups} />}
    </LoadedPanel>
  );
};
