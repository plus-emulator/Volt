import type { GroupDetails } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';

export interface OpenGroupProps {
  readonly details: GroupDetails;
  readonly controls: Pick<HotelControls, 'friends' | 'groups' | 'locateImage' | 'navigator' | 'player' | 'profile'>;
}
