import type { FloorFurniture, Inventory, OwnedFurniture } from '@volt/world';
import type { Accessor } from 'solid-js';

interface FurnitureDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export type FurnitureDescriber = (furniture: Pick<OwnedFurniture, 'kind' | 'typeId'>) => FurnitureDescription;

export interface BuildingControls {
  readonly inventory: Inventory;
  readonly isCarrying: Accessor<boolean>;
  readonly selectedFurniture: Accessor<FloorFurniture | undefined>;
  readonly requestInventory: () => void;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly carryFromInventory: (furniture: OwnedFurniture) => void;
  readonly carryFromRoom: (furniture: FloorFurniture) => void;
  readonly turn: (furniture: FloorFurniture) => void;
  readonly pickUp: (furniture: FloorFurniture) => void;
  readonly use: (furniture: FloorFurniture) => void;
  readonly deselect: () => void;
}
