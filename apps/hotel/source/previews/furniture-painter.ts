import type { FurniturePainter, FurniturePainterLoader } from '@volt/interface';
import {
  chooseDirection,
  drawFurniture,
  type FurnitureLook,
  isBillboard,
  type LayerPicture,
  listStates,
  type PictureLoader,
  type SpriteImage,
} from '@volt/scene';
import { type FloorFurniture, PLAIN_FURNITURE, readVariant } from '@volt/world';
import { paintLayers } from './paint-layers.ts';

const isVisibleAlone = ({ blend }: SpriteImage): boolean => blend === 'normal' || blend === 'add';

interface PaintedFurniture {
  readonly furniture: FloorFurniture;
  readonly pictures: ReadonlyMap<number, LayerPicture | undefined>;
}

export const describeUnplaced = ({
  groupLook,
  state,
  typeId,
  wrapping = 0,
}: Parameters<FurniturePainterLoader>[0]): FloorFurniture => ({
  ...PLAIN_FURNITURE,
  ...readVariant(state),
  id: 0,
  typeId,
  rotation: 0,
  position: { x: 0, y: 0, z: 0 },
  groupLook,
  wrapping,
});

export const loadPaintedPictures = async (
  { art }: FurnitureLook,
  furniture: FloorFurniture,
  loadPicture: PictureLoader,
): Promise<PaintedFurniture['pictures']> => {
  const directions = isBillboard(art) ? [] : [...art.directions.keys()];
  const pictures = await Promise.all(
    directions.map(async (rotation) => [rotation, await loadPicture(art, { ...furniture, rotation })] as const),
  );
  return new Map(pictures);
};

export const createFurniturePainter = (
  look: FurnitureLook,
  { furniture, pictures }: PaintedFurniture,
): FurniturePainter => ({
  rotations: look.art.rotations,
  states: listStates(look.art),
  paint: (rotation, state, properties = furniture.properties) => {
    const picture = pictures.get(chooseDirection(look.art, rotation));
    return paintLayers(
      drawFurniture(look, { ...furniture, rotation, state, properties }, picture).filter(isVisibleAlone),
    )?.picture;
  },
});
