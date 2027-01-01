import type { LiveTopic } from './opened-furniture.ts';
import type { HotelControls } from './hotel-controls.ts';

export interface FurniturePanelProps<Name extends keyof HotelControls> {
  readonly topic: LiveTopic;
  readonly furnitureId: number;
  readonly controls: Pick<HotelControls, Name>;
  readonly canBuild: boolean;
  readonly onClose: () => void;
}
