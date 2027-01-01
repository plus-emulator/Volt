import { paintImage } from '../room-view/paint-image.ts';
import { dressPlainly, type RoomArt } from '../room-view/room-art.ts';

const FACE_PREFIX = 'hd-';

export const loadGarmentImage = async (art: RoomArt, garment: string): Promise<ImageData | undefined> => {
  const garmentArt = await art.findFigureArt(dressPlainly(garment));
  const image = garment.startsWith(FACE_PREFIX) ? garmentArt?.portray()?.head : garmentArt?.drawGarment();
  return image && paintImage(image);
};
