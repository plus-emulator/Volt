import type { Carrying, FurnitureLook } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import {
  type CatalogueOffer,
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
  readonly decorate?: () => void;
}

export interface NewFurnitureOrder {
  readonly furniture: WarehouseFurniture;
  readonly isPlacedOnce?: boolean;
  readonly groupLook?: GroupLook | undefined;
  readonly placer: NewFurniturePlacer;
}

export const readFurniture = ({ id, products }: CatalogueOffer): WarehouseFurniture | undefined => {
  const [product] = products;
  if (product?.kind !== 'floor' && product?.kind !== 'wall') return undefined;
  return { offerId: id, kind: product.kind, typeId: product.typeId, variant: product.variant };
};

export const findPlacing = (
  { furniture, placer }: NewFurnitureOrder,
  { floorCarrier, pointer, wallCarrier }: Pick<RoomScene, 'floorCarrier' | 'pointer' | 'wallCarrier'>,
): (() => void) | undefined => {
  const { fittedFurniture: floorFurniture } = floorCarrier;
  const { fittedFurniture: wallFurniture } = wallCarrier;
  if (placer.decorate) return pointer.isOnRoom ? placer.decorate : undefined;
  if (floorFurniture) return () => placer.placeOnFloor(furniture, floorFurniture);
  return wallFurniture && (() => placer.hang(furniture, wallFurniture));
};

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

export const describeCarrying = (order: NewFurnitureOrder): Carrying => ({
  kind: order.placer.decorate ? 'decoration' : order.furniture.kind,
  isPlaced: false,
  look: describeLook(order),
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
