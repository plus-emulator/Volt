import type { OwnedFurniture } from '@volt/world';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { paintFurniture } from '../paint-furniture.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';

interface FurnitureFrontProps {
  readonly furniture: Pick<OwnedFurniture, 'kind' | 'state' | 'typeId'>;
  readonly loadPainter: FurniturePainterLoader;
}

export const FurnitureFront = (props: FurnitureFrontProps) => (
  <LoadedImage
    source={props.furniture}
    load={({ kind, state, typeId }) => paintFurniture(props.loadPainter, { kind, state, typeId })}
  />
);
