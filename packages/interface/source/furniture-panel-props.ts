import type { FurniturePanelTopic } from './opened-furniture.ts';
import type { HotelControls } from './hotel-controls.ts';

export interface FurniturePanelProps<Name extends keyof HotelControls> {
  readonly topic: FurniturePanelTopic;
  readonly furnitureId: number;
  readonly controls: Pick<HotelControls, Name>;
  readonly canBuild: boolean;
  readonly onClose: () => void;
}
