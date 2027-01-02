import { createMemo, Show } from 'solid-js';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { TintedIcon } from '../tinted-icon/tinted-icon.tsx';

interface FurniturePictureProps {
  readonly furniture: SelectedFurniture;
  readonly building: Pick<BuildingControls, 'loadDescriber' | 'loadFurniturePainter'>;
}

const TOWARDS_VIEWER = 4;
const WIDEST_PICTURE = 140;
const TALLEST_PICTURE = 200;

const isTooLarge = (image: ImageData | undefined): boolean =>
  image !== undefined && (image.width > WIDEST_PICTURE || image.height > TALLEST_PICTURE);

export const FurniturePicture = (props: FurniturePictureProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  const image = createMemo(async () => {
    const { groupLook, id, kind, state, typeId } = props.furniture;
    const painter = await props.building.loadFurniturePainter({ kind, state, typeId, groupLook, placedId: id });
    return painter?.paint(TOWARDS_VIEWER, state);
  });
  return (
    <Show when={isTooLarge(image())} fallback={<PaintedImage image={image()} />}>
      <TintedIcon furniture={props.furniture} iconUrl={describer()(props.furniture).iconUrl} />
    </Show>
  );
};
