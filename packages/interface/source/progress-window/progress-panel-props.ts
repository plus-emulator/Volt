import type { HotelControls } from '../hotel-controls.ts';

export interface ProgressPanelProps {
  readonly controls: Pick<
    HotelControls,
    | 'badges'
    | 'building'
    | 'campaigns'
    | 'catalogue'
    | 'links'
    | 'locateImage'
    | 'newThings'
    | 'player'
    | 'profile'
    | 'progress'
    | 'purse'
  >;
  readonly section?: string | undefined;
  readonly onClose: () => void;
}
