import type { AssetBundle } from './asset-bundle.ts';
import { BYTES_PER_COLOR, countIndexBytes, HEADER_BYTES, HEADER_OFFSETS, SIGNATURE } from './bundle-format.ts';
import { readFrameSizes } from './frame-sizes.ts';
import { inflate } from './inflate.ts';
import { createColorIndexes, unpackPixels, unpackPalette } from './unpack-colors.ts';

const TEXT_DECODER = new TextDecoder();

export const decodeBundle = async (bundle: ArrayBuffer): Promise<AssetBundle> => {
  const header = new DataView(bundle, 0, HEADER_BYTES);
  if (TEXT_DECODER.decode(new Uint8Array(bundle, 0, SIGNATURE.length)) !== SIGNATURE) {
    throw new Error('The file is not a version 1 Volt bundle');
  }
  const contentLength = header.getUint32(HEADER_OFFSETS.contentLength, true);
  const paletteStart = header.getUint32(HEADER_OFFSETS.descriptionLength, true);
  const colorCount = header.getUint32(HEADER_OFFSETS.colorCount, true);
  const content = await inflate(new Uint8Array(bundle, HEADER_BYTES), contentLength);

  const description: unknown = JSON.parse(TEXT_DECODER.decode(content.subarray(0, paletteStart)));
  const frameSizes = readFrameSizes(description);
  const pixelCount = frameSizes.reduce((total, { height, width }) => total + width * height, 0);
  const pixelStart = paletteStart + colorCount * BYTES_PER_COLOR;
  if (pixelStart + pixelCount * countIndexBytes(colorCount) !== contentLength) {
    throw new Error('The pixels of the bundle do not fit its frames');
  }

  const colorIndexes = createColorIndexes(pixelCount, colorCount);
  unpackPixels(content.subarray(pixelStart), frameSizes, colorIndexes);
  return { description, palette: unpackPalette(content.subarray(paletteStart, pixelStart)), colorIndexes };
};
