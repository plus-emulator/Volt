import type { LiveTopic } from './opened-furniture.ts';
import type { HotelControls } from './hotel-controls.ts';

export interface FurniturePanelProps {
  readonly topic: LiveTopic;
  readonly furnitureId: number;
  readonly controls: HotelControls;
  readonly canBuild: boolean;
  readonly onClose: () => void;
}
