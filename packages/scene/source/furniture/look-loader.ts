import type { FurnitureReference } from '@volt/world';
import type { PositionedFurniture } from './compose-furniture.ts';
import type { FurnitureArt } from './furniture-art.ts';
import type { LayerPicture } from './layer-picture.ts';
import type { FurnitureLook } from './play-furniture.ts';

export type FurnitureModel = Pick<PositionedFurniture, 'typeId' | 'state'>;

export type FurnitureLookLoader = (
  kind: FurnitureReference['kind'],
  model: FurnitureModel,
) => Promise<FurnitureLook | undefined>;

export type PictureLoader = (
  art: FurnitureArt,
  furniture: PositionedFurniture,
) => Promise<LayerPicture | undefined> | undefined;

export const isSameModel = (first: FurnitureModel, second: FurnitureModel): boolean =>
  first.typeId === second.typeId && first.state === second.state;
