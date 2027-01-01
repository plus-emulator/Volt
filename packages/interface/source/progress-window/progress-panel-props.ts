import type { HotelControls } from '../hotel-controls.ts';

export interface ProgressPanelProps {
  readonly controls: HotelControls;
  readonly section?: string | undefined;
  readonly onClose: () => void;
}
