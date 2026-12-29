import type { RoomControls } from '../room-controls.ts';

export interface LivePanelProps {
  readonly furnitureId: number;
  readonly controls: RoomControls;
  readonly canBuild: boolean;
  readonly onClose: () => void;
}
