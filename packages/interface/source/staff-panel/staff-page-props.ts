import type { RoomControls } from '../room-controls.ts';

export interface StaffPageProps {
  readonly controls: RoomControls;
  readonly onEnterRoom: (roomId: number) => void;
}
