import { createMemo } from 'solid-js';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';

interface FurniturePictureProps {
  readonly furniture: SelectedFurniture;
  readonly loadFurniturePainter: BuildingControls['loadFurniturePainter'];
}

const FRONT_ROTATION = 2;

export const FurniturePicture = (props: FurniturePictureProps) => {
  const image = createMemo(async () => {
    const { kind, state, typeId } = props.furniture;
    const painter = await props.loadFurniturePainter({ kind, state, typeId });
    const rotation = painter?.rotations.find((shown) => shown === FRONT_ROTATION) ?? painter?.rotations[0] ?? 0;
    return painter?.paint(rotation, state);
  });
  return <PaintedImage image={image()} />;
};
