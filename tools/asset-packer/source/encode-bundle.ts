import { promisify } from 'node:util';
import { deflate } from 'node:zlib';
import { HEADER_BYTES, HEADER_OFFSETS, SIGNATURE } from '@volt/assets/bundle-format';
import { cutFrames } from './cut-frames.ts';
import { indexColors, packPalette, packPixels } from './pack-colors.ts';
import type { SourceBundle } from './read-bundle.ts';

const SMALLEST_OUTPUT = { level: 9, memLevel: 5 };

const compress = promisify<Buffer, typeof SMALLEST_OUTPUT, Buffer>(deflate);

export const encodeBundle = async ({ description, name, picture }: SourceBundle): Promise<Buffer> => {
  const { documentClass: _documentClass, spritesheet, ...keptDescription } = description;
  const frames = picture ? cutFrames(name, picture, spritesheet) : {};
  const placements = Object.fromEntries(
    Object.entries(frames).map(([frameName, { placement }]) => [frameName, placement]),
  );
  const packedDescription = Buffer.from(JSON.stringify({ ...keptDescription, frames: placements }));

  const pixelGroups = Object.values(frames).map(({ columns }) => columns);
  const indexByColor = indexColors(pixelGroups);
  const palette = packPalette(Uint32Array.from(indexByColor.keys()));
  const content = Buffer.concat([packedDescription, palette, ...packPixels(pixelGroups, indexByColor)]);

  const header = Buffer.alloc(HEADER_BYTES);
  header.write(SIGNATURE);
  header.writeUInt32LE(content.length, HEADER_OFFSETS.contentLength);
  header.writeUInt32LE(packedDescription.length, HEADER_OFFSETS.descriptionLength);
  header.writeUInt32LE(indexByColor.size, HEADER_OFFSETS.colorCount);
  return Buffer.concat([header, await compress(content, SMALLEST_OUTPUT)]);
};
