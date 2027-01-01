import { createMemo } from 'solid-js';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';

interface FurniturePictureProps {
  readonly furniture: SelectedFurniture;
  readonly loadFurniturePainter: BuildingControls['loadFurniturePainter'];
}

const FRONT_ROTATION = 2;
const QUARTER_TURN = 2;
const ROTATION_COUNT = 8;

export const FurniturePicture = (props: FurniturePictureProps) => {
  const image = createMemo(async () => {
    const { groupLook, id, kind, rotation = FRONT_ROTATION, state, typeId } = props.furniture;
    const painter = await props.loadFurniturePainter({ kind, state, typeId, groupLook, placedId: id });
    return painter?.paint((rotation + QUARTER_TURN) % ROTATION_COUNT, state);
  });
  return <PaintedImage image={image()} />;
};
