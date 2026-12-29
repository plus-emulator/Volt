import { numberWrapping, type Wrapping } from '@volt/world';
import { createMemo } from 'solid-js';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';

interface WrappingPictureProps {
  readonly wrapping: Wrapping;
  readonly loadFurniturePainter: FurniturePainterLoader;
}

export const WrappingPicture = (props: WrappingPictureProps) => {
  const image = createMemo(async () => {
    const furniture = { kind: 'floor', typeId: props.wrapping.boxTypeId, state: '' } as const;
    const painter = await props.loadFurniturePainter({ ...furniture, wrapping: numberWrapping(props.wrapping) });
    return painter?.paint(painter.rotations[0] ?? 0, '');
  });
  return <PaintedImage image={image()} />;
};
