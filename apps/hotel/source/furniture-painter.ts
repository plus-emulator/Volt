import type { FurniturePainter } from '@volt/interface';
import { drawFurniture, type FurnitureLook, listStates, type SpriteImage } from '@volt/scene';
import { paintLayers } from './paint-layers.ts';

const isVisibleAlone = ({ blend }: SpriteImage): boolean => blend === 'normal' || blend === 'add';

export const createFurniturePainter = (look: FurnitureLook, wrapping: number): FurniturePainter => ({
  rotations: look.art.rotations,
  states: listStates(look.art),
  paint: (rotation, state, properties) =>
    paintLayers(drawFurniture(look, { rotation, state, wrapping, properties }).filter(isVisibleAlone))?.picture,
});
