import type { FoundingOptions } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';

export interface FoundingPanelProps {
  readonly options: FoundingOptions;
  readonly controls: HotelControls;
}
