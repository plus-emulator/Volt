import type { Recycler, Room, Trade } from '@volt/world';
import type { BuildingControls } from './building-controls.ts';

export interface RecyclerSettings {
  readonly slotCount: number;
  readonly ducketPrice: number;
}

export interface RecyclerControls {
  readonly recycler: Recycler;
  readonly room: Room;
  readonly trade: Trade;
  readonly settings: RecyclerSettings;
  readonly building: BuildingControls;
  readonly commands: {
    readonly requestStatus: () => void;
    readonly requestPrizes: () => void;
    readonly recycle: (furnitureIds: readonly number[]) => void;
  };
}
