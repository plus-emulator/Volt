import type { HotelControls } from '../hotel-controls.ts';

export interface StaffWindowProps {
  readonly controls: HotelControls;
  readonly onEnterRoom: (roomId: number) => void;
}
