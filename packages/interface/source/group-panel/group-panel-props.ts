import type { GroupDetails } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';

export interface OpenGroupProps {
  readonly details: GroupDetails;
  readonly controls: HotelControls;
}
