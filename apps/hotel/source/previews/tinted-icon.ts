import type { TintedFurniture } from '@volt/interface';
import { drawTintedIcon } from '@volt/scene';
import { readColorVariant } from '@volt/world';
import { paintLayers } from './paint-layers.ts';
import type { RoomArt } from '../room-view/room-art.ts';

export const loadTintedIcon = async (
  art: RoomArt,
  { groupLook, kind, state, typeId }: TintedFurniture,
): Promise<ImageData | undefined> => {
  const look = await art.loadFurnitureLook(kind, { state, typeId });
  return look && paintLayers(drawTintedIcon(look.art, { groupLook, properties: readColorVariant(state) }))?.picture;
};
