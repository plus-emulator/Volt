import type { FurnitureLook } from '@volt/interface';
import {
  type FloorFurniture,
  type GroupLook,
  PLAIN_FURNITURE,
  readColorVariant,
  type WallFurniture,
  type WarehouseFurniture,
} from '@volt/world';

export const NEW_FURNITURE_ID = -1;

export interface NewFurniturePlacer {
  readonly placeOnFloor: (chosen: WarehouseFurniture, placed: FloorFurniture) => void;
  readonly hang: (chosen: WarehouseFurniture, placed: WallFurniture) => void;
}

export interface NewFurnitureOrder {
  readonly furniture: WarehouseFurniture;
  readonly isPlacedOnce?: boolean;
  readonly groupLook?: GroupLook | undefined;
  readonly placer: NewFurniturePlacer;
}

export const createCargo = (
  furniture: Pick<FloorFurniture, 'id' | 'typeId'> & Partial<FloorFurniture>,
): FloorFurniture => ({
  ...PLAIN_FURNITURE,
  state: '',
  rotation: 0,
  position: { x: 0, y: 0, z: 0 },
  ...furniture,
});

export const describeLook = ({ furniture, groupLook }: NewFurnitureOrder): FurnitureLook => ({
  kind: furniture.kind,
  typeId: furniture.typeId,
  state: furniture.variant,
  groupLook,
});

export const createOrderedCargo = ({ furniture, groupLook }: NewFurnitureOrder): FloorFurniture =>
  createCargo({
    id: NEW_FURNITURE_ID,
    typeId: furniture.typeId,
    rotation: furniture.rotation ?? 0,
    state: furniture.state ?? '',
    groupLook,
    properties: readColorVariant(furniture.variant),
  });
