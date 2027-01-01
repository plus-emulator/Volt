import type { HotelControls } from '../hotel-controls.ts';
import type { LinkControls } from '../link-controls.ts';

export interface ProgressPanelProps {
  readonly controls: HotelControls;
  readonly links: LinkControls;
  readonly onOpenProfile: (accountId: number) => void;
  readonly section?: string | undefined;
  readonly onClose: () => void;
}
