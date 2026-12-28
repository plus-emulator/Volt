import type { AssetBundle, PixelSheet } from './asset-bundle.ts';
import { indexColors } from './index-colors.ts';
import { parseJson, unpackBundle } from './bundle-index.ts';

const readPixels = async (image: Uint8Array<ArrayBuffer>, mimeType: string): Promise<PixelSheet> => {
  const bitmap = await createImageBitmap(new Blob([image], { type: mimeType }), { colorSpaceConversion: 'none' });
  const { height, width } = bitmap;
  const context = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('This browser cannot decode images in a worker');
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  return indexColors(new Uint32Array(context.getImageData(0, 0, width, height).data.buffer), width);
};

export const decodeBundle = async (bundle: ArrayBuffer): Promise<AssetBundle> => {
  const files = await unpackBundle(bundle);
  const description = files.find(({ mimeType }) => mimeType === 'application/json');
  const image = files.find(({ mimeType }) => mimeType.startsWith('image/'));
  return {
    description: description ? parseJson(description.content) : undefined,
    sheet: image ? await readPixels(image.content, image.mimeType) : undefined,
  };
};
