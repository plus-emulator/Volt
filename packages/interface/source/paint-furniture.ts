import type { FurniturePainterLoader } from './furniture-painter.ts';

type PaintedFurniture = Parameters<FurniturePainterLoader>[0];

const FRONT_ROTATION = 2;

export const paintFurniture = async (
  loadPainter: FurniturePainterLoader,
  furniture: PaintedFurniture,
  wantedRotation = FRONT_ROTATION,
): Promise<ImageData | undefined> => {
  const painter = await loadPainter(furniture);
  const rotation = painter?.rotations.findLast((known) => known <= wantedRotation) ?? painter?.rotations[0];
  return rotation === undefined ? undefined : painter?.paint(rotation, furniture.state);
};
