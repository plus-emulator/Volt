import { crc32, deflateSync } from 'node:zlib';
import type { Picture } from './read-png.ts';

const SIGNATURE = Buffer.from('\u0089PNG\r\n\u001A\n', 'latin1');
const EIGHT_BIT_RGBA = [8, 6, 0, 0, 0];
const BYTES_PER_PIXEL = 4;
const HEADER_BYTES = 13;
const BEST_COMPRESSION = 9;

const writeChunk = (name: string, content: Buffer): Buffer => {
  const body = Buffer.concat([Buffer.from(name, 'latin1'), content]);
  const chunk = Buffer.alloc(body.length + 8);
  chunk.writeUInt32BE(content.length, 0);
  body.copy(chunk, 4);
  chunk.writeUInt32BE(crc32(body), body.length + 4);
  return chunk;
};

export const writePng = ({ height, pixels, width }: Picture): Buffer => {
  const header = Buffer.alloc(HEADER_BYTES);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set(EIGHT_BIT_RGBA, 8);
  const channels = Buffer.from(pixels.buffer, pixels.byteOffset, pixels.byteLength);
  const rowBytes = width * BYTES_PER_PIXEL;
  const rows = Buffer.alloc((rowBytes + 1) * height);
  for (let row = 0; row < height; row += 1) {
    channels.copy(rows, row * (rowBytes + 1) + 1, row * rowBytes, (row + 1) * rowBytes);
  }
  return Buffer.concat([
    SIGNATURE,
    writeChunk('IHDR', header),
    writeChunk('IDAT', deflateSync(rows, { level: BEST_COMPRESSION })),
    writeChunk('IEND', Buffer.alloc(0)),
  ]);
};
