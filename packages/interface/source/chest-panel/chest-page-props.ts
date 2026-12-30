import type { ChestRights, ChestSettings, OpenChest } from '@volt/world';
import type { WiredChestControls } from '../wired-chest-controls.ts';

export interface ChestPageProps {
  readonly controls: WiredChestControls;
  readonly chest: OpenChest;
  readonly settings: ChestSettings;
  readonly rights: ChestRights;
  readonly canInspect: boolean;
}
