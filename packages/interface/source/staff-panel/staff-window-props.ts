import type { RoomControls } from '../room-controls.ts';

export interface StaffWindowProps {
  readonly controls: RoomControls;
  readonly onEnterRoom: (roomId: number) => void;
}
