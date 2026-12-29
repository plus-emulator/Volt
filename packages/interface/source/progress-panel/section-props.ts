import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';

export interface SectionProps {
  readonly controls: ProgressControls;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}
