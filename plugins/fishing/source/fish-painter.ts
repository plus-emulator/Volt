import type { PluginApi } from '@volt/plugin-api';
import { drawFish, type FishDrawing } from './draw-fish.ts';
import { fishMessage } from './generated/messages.ts';
import { cropPicture, hardenEdges, halvePicture } from './picture-canvas.ts';

export interface FishLook extends FishDrawing {
  readonly image: string;
}

export interface FishFrame {
  readonly size: number;
  readonly drawnScale: number;
  readonly canDouble?: boolean;
}

interface FishPainting {
  readonly picture: ImageData;
  readonly isDrawn: boolean;
}

export interface FishPainter {
  readonly locate: (look: FishLook) => string | undefined;
  readonly paint: (look: FishLook, frame: FishFrame) => Promise<FishPainting>;
}

type PictureSize = Pick<ImageData, 'height' | 'width'>;

const FURNITURE_NAME = /^[\w*]*$/;
const FRONT_ROTATION = 2;
const MOST_SQUEEZING = 1.5;

export const hasRoomToDouble = ({ canDouble, size }: FishFrame, { height, width }: PictureSize): boolean =>
  canDouble === true && Math.max(height, width) * 2 <= size;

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
    paint: async (look, frame) => {
      const loading = picturesByName.get(look.image) ?? paintFurniture(look.image).catch(() => undefined);
      picturesByName.set(look.image, loading);
      const picture = await loading;
      if (!picture) return { picture: drawFish(look, frame.drawnScale), isDrawn: true };
      const isLarge = Math.max(picture.height, picture.width) > frame.size * MOST_SQUEEZING;
      return { picture: isLarge ? halvePicture(picture) : picture, isDrawn: false };
    },
  };
};
