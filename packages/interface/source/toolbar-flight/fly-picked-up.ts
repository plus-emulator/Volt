import type { FurnitureReference, OwnedFurniture } from '@volt/world';
import type { BuildingControls } from '../building-controls.ts';
import type { ScreenPoint } from '../room-view.ts';
import { flyToToolbar } from './fly-to-toolbar.ts';

type PickedUp = FurnitureReference & Pick<OwnedFurniture, 'kind' | 'typeId' | 'state'>;

const GROUNDED_CLASS = /post.it|external_image_wallitem/;

export const flyPickedUp = async (
  { loadClassName, loadDescriber }: Pick<BuildingControls, 'loadClassName' | 'loadDescriber'>,
  furniture: PickedUp,
  start: ScreenPoint,
): Promise<void> => {
  const [className, describe] = await Promise.all([loadClassName(furniture), loadDescriber()]);
  if (GROUNDED_CLASS.test(className)) return;
  const icon = new Image();
  icon.src = describe(furniture).iconUrl;
  await icon.decode();
  flyToToolbar(icon, start, 'inventory');
};
