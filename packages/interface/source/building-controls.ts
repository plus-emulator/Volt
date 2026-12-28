import type { FurnitureReference, Inventory, OwnedFurniture } from '@volt/world';
import type { Accessor } from 'solid-js';

interface FurnitureDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export type FurnitureDescriber = (furniture: Pick<OwnedFurniture, 'kind' | 'typeId'>) => FurnitureDescription;

export interface SelectedFurniture extends FurnitureReference {
  readonly typeId: number;
}

export interface BuildingControls {
  readonly inventory: Inventory;
  readonly isCarrying: Accessor<boolean>;
  readonly selectedFurniture: Accessor<SelectedFurniture | undefined>;
  readonly requestInventory: () => void;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly carryFromInventory: (furniture: OwnedFurniture) => void;
  readonly carryFromRoom: (furniture: FurnitureReference) => void;
  readonly turn: (furniture: FurnitureReference) => void;
  readonly pickUp: (furniture: FurnitureReference) => void;
  readonly use: (furniture: FurnitureReference) => void;
  readonly deselect: () => void;
}
