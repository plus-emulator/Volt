import type { LayerPicture } from '@volt/scene';
import { cutPicture, loadImage } from './cut-picture.ts';

interface PhotoPlace {
  readonly area: { readonly width: number; readonly height: number };
  readonly isOnLeftWall: boolean;
}

const PHOTO_BORDER = 20;
const WALL_SLOPE = 0.5;

export const drawPhoto = async (
  path: string,
  { area, isOnLeftWall }: PhotoPlace,
): Promise<LayerPicture | undefined> => {
  const image = await loadImage(path);
  const framedWidth = image.width + 2 * PHOTO_BORDER;
  const framedHeight = image.height + 2 * PHOTO_BORDER;
  const scale = Math.min(area.width / framedWidth, area.height / framedHeight);
  const width = Math.ceil(framedWidth * scale);
  const rise = width * WALL_SLOPE;
  const slope = isOnLeftWall ? -WALL_SLOPE : WALL_SLOPE;
  return cutPicture({ width, height: Math.ceil(framedHeight * scale + rise) }, (context) => {
    context.setTransform(scale, slope * scale, 0, scale, 0, isOnLeftWall ? rise : 0);
    context.fillRect(0, 0, framedWidth, framedHeight);
    context.drawImage(image, PHOTO_BORDER, PHOTO_BORDER);
  });
};
