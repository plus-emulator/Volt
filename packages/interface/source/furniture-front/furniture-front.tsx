import type { OwnedFurniture } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';

interface FurnitureFrontProps {
  readonly furniture: Pick<OwnedFurniture, 'kind' | 'state' | 'typeId'>;
  readonly loadPainter: FurniturePainterLoader;
}

const FRONT_ROTATION = 2;

export const FurnitureFront = (props: FurnitureFrontProps) => {
  const image = createMemo(async () => {
    const { kind, state, typeId } = props.furniture;
    const painter = await props.loadPainter({ kind, state, typeId });
    const rotation = painter?.rotations.includes(FRONT_ROTATION) ? FRONT_ROTATION : painter?.rotations[0];
    return rotation === undefined ? undefined : painter?.paint(rotation, state);
  });
  return (
    <Loading>
      <PaintedImage image={image()} />
    </Loading>
  );
};
