import type { FurniturePainter, FurniturePainterLoader } from '@volt/interface';
import { drawFurniture, type FurnitureLook, listStates, type SpriteImage } from '@volt/scene';
import { paintLayers } from './paint-layers.ts';

const isVisibleAlone = ({ blend }: SpriteImage): boolean => blend === 'normal' || blend === 'add';

type PaintedDetails = Pick<Parameters<FurniturePainterLoader>[0], 'groupLook' | 'wrapping'>;

export const createFurniturePainter = (
  look: FurnitureLook,
  { groupLook, wrapping = 0 }: PaintedDetails,
): FurniturePainter => ({
  rotations: look.art.rotations,
  states: listStates(look.art),
  paint: (rotation, state, properties) =>
    paintLayers(drawFurniture(look, { rotation, state, wrapping, groupLook, properties }).filter(isVisibleAlone))
      ?.picture,
});
