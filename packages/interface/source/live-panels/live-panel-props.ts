import type { LiveTopic } from '@volt/world';
import type { RoomControls } from '../room-controls.ts';

export interface LivePanelProps {
  readonly topic: LiveTopic;
  readonly furnitureId: number;
  readonly controls: RoomControls;
  readonly canBuild: boolean;
  readonly onClose: () => void;
}
