import type { HotelControls } from '../hotel-controls.ts';

export interface ProgressPanelProps {
  readonly controls: Pick<
    HotelControls,
    'badges' | 'links' | 'locateImage' | 'newThings' | 'player' | 'profile' | 'progress'
  >;
  readonly section?: string | undefined;
  readonly onClose: () => void;
}
