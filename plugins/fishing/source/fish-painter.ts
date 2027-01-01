import type { PluginApi } from '@volt/plugin-api';
import { drawFish, type FishDrawing } from './draw-fish.ts';
import { fishMessage } from './generated/messages.ts';
import { cropPicture, hardenEdges } from './picture-canvas.ts';

export interface FishLook extends FishDrawing {
  readonly image: string;
}

export interface FishPainter {
  readonly locate: (look: FishLook) => string | undefined;
  readonly paint: (look: FishLook) => Promise<ImageData>;
}

const FURNITURE_NAME = /^[\w*]*$/;
const FRONT_ROTATION = 2;

export const createFishPainter = (hotel: PluginApi): FishPainter => {
  const { loadFurniturePainter, loadFurnitureType, locateFile } = hotel;
  const pictureFolder = new URL(locateFile('img/'), location.href).href;
  const picturesByName = new Map<string, Promise<ImageData | undefined>>();
  hotel.messages.listen(fishMessage, () => picturesByName.clear());

  const paintFurniture = async (className: string): Promise<ImageData | undefined> => {
    const typeId = await loadFurnitureType(className);
    const painter = typeId === undefined ? undefined : await loadFurniturePainter({ kind: 'floor', typeId, state: '' });
    const picture = painter?.paint(FRONT_ROTATION, '');
    return picture && cropPicture(hardenEdges(picture));
  };

  return {
    locate: ({ image }) => {
      if (FURNITURE_NAME.test(image) || !URL.canParse(image, pictureFolder)) return undefined;
      const { href, protocol } = new URL(image, pictureFolder);
      return protocol === 'https:' || href.startsWith(pictureFolder) ? href : undefined;
    },
    paint: async (look) => {
      const picture = picturesByName.get(look.image) ?? paintFurniture(look.image).catch(() => undefined);
      picturesByName.set(look.image, picture);
      return (await picture) ?? drawFish(look);
    },
  };
};
