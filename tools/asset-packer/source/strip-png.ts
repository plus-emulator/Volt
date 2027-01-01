import { crc32 } from 'node:zlib';
import { checkSignature } from './read-png.ts';

const SIGNATURE_BYTES = 8;
const CHUNK_OVERHEAD = 12;
const CHECKSUM_BYTES = 4;
const LAST_CHUNK = 'IEND';
const VISIBLE_CHUNKS: ReadonlySet<string> = new Set(['IHDR', 'PLTE', 'tRNS', 'IDAT', LAST_CHUNK]);

export const stripPng = (png: Buffer): Buffer => {
  checkSignature(png);
  const parts = [png.subarray(0, SIGNATURE_BYTES)];
  let position = SIGNATURE_BYTES;
  let name = '';
  while (name !== LAST_CHUNK) {
    const end = position + png.readUInt32BE(position) + CHUNK_OVERHEAD;
    const checksumStart = end - CHECKSUM_BYTES;
    if (crc32(png.subarray(position + 4, checksumStart)) !== png.readUInt32BE(checksumStart)) {
      throw new Error('The PNG is damaged');
    }
    name = png.toString('latin1', position + 4, position + 8);
    if (VISIBLE_CHUNKS.has(name)) parts.push(png.subarray(position, end));
    position = end;
  }
  return Buffer.concat(parts);
};
