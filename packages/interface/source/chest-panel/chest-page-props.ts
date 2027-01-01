import type { ChestRights, ChestSettings, OpenChest } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';

export interface ChestPageProps {
  readonly controls: HotelControls;
  readonly chest: OpenChest;
  readonly settings: ChestSettings;
  readonly rights: ChestRights;
  readonly canInspect: boolean;
}
