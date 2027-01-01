import type { Recycler } from '@volt/world';

export interface RecyclerSettings {
  readonly slotCount: number;
  readonly ducketPrice: number;
}

export interface RecyclerControls {
  readonly recycler: Recycler;
  readonly settings: RecyclerSettings;
  readonly commands: {
    readonly requestStatus: () => void;
    readonly requestPrizes: () => void;
    readonly recycle: (furnitureIds: readonly number[]) => void;
  };
}
