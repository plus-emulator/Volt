import type { HabbiconLoader } from '../room-view/habbicon-loader.ts';
import { paintImage } from '../room-view/paint-image.ts';

const mirror = (image: ImageData): ImageData => {
  const pixels = new Uint32Array(image.data.slice().buffer);
  for (let start = 0; start < pixels.length; start += image.width) {
    pixels.subarray(start, start + image.width).reverse();
  }
  return new ImageData(new Uint8ClampedArray(pixels.buffer), image.width);
};

export const loadRightFacingHabbicon = async (
  loader: HabbiconLoader,
  habbiconId: number,
): Promise<ImageData | undefined> => {
  const [picture, habbicon] = await Promise.all([loader.loadPicture(habbiconId), loader.load(habbiconId)]);
  const image = picture && paintImage(picture);
  return image && habbicon?.isFacingLeft ? mirror(image) : image;
};
