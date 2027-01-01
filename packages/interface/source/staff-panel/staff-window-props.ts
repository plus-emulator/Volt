import type { HotelControls } from '../hotel-controls.ts';

export interface StaffWindowProps {
  readonly controls: Pick<HotelControls, 'navigator' | 'player' | 'room' | 'safety' | 'selection' | 'staff'>;
}
