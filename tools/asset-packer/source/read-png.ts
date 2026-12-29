import { inflateSync } from 'node:zlib';

const SIGNATURE = '\u0089PNG\r\n\u001A\n';
const HEADER_START = 16;
const CHUNK_OVERHEAD = 12;
const EIGHT_BIT_RGBA = '8,6,0,0,0';
const BYTES_PER_PIXEL = 4;

export interface Picture {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint32Array;
}

const readPixelChunks = (png: Buffer): Buffer => {
  const chunks: Buffer[] = [];
  let position = SIGNATURE.length;
  while (position < png.length) {
    const length = png.readUInt32BE(position);
    const start = position + 8;
    if (png.toString('latin1', position + 4, start) === 'IDAT') chunks.push(png.subarray(start, start + length));
    position += length + CHUNK_OVERHEAD;
  }
  return Buffer.concat(chunks);
};

const predictPaeth = (left: number, above: number, corner: number): number => {
  const leftDistance = Math.abs(above - corner);
  const aboveDistance = Math.abs(left - corner);
  const cornerDistance = Math.abs(left + above - 2 * corner);
  if (leftDistance <= aboveDistance && leftDistance <= cornerDistance) return left;
  return aboveDistance <= cornerDistance ? above : corner;
};

const PREDICTORS = [
  () => 0,
  (left: number) => left,
  (_left: number, above: number) => above,
  (left: number, above: number) => (left + above) >> 1,
  predictPaeth,
];

const removeFilter = (filter: number, filteredRow: Uint8Array, rowAbove: Uint8Array): Uint8Array<ArrayBuffer> => {
  const predict = PREDICTORS[filter];
  if (!predict) throw new Error('The PNG uses an unknown filter');
  const row = new Uint8Array(rowAbove.length);
  for (const [position, difference] of filteredRow.entries()) {
    const target = position + BYTES_PER_PIXEL;
    row[target] = difference + predict(row[position] ?? 0, rowAbove[target] ?? 0, rowAbove[position] ?? 0);
  }
  return row;
};

const removeFilters = (filtered: Buffer, rowBytes: number): Uint8Array<ArrayBuffer> => {
  const height = filtered.length / (rowBytes + 1);
  const channels = new Uint8Array(rowBytes * height);
  let paddedRow = new Uint8Array(BYTES_PER_PIXEL + rowBytes);
  for (let row = 0; row < height; row += 1) {
    const start = row * (rowBytes + 1);
    paddedRow = removeFilter(filtered.readUInt8(start), filtered.subarray(start + 1, start + 1 + rowBytes), paddedRow);
    channels.set(paddedRow.subarray(BYTES_PER_PIXEL), row * rowBytes);
  }
  return channels;
};

export const readPng = (png: Buffer): Picture => {
  if (!png.toString('latin1').startsWith(SIGNATURE)) throw new Error('The image is not a PNG');
  const width = png.readUInt32BE(HEADER_START);
  const height = png.readUInt32BE(HEADER_START + 4);
  if (png.subarray(HEADER_START + 8, HEADER_START + 13).join() !== EIGHT_BIT_RGBA) {
    throw new Error('Only plain PNG images with 8-bit RGBA colours are supported');
  }
  const rowBytes = width * BYTES_PER_PIXEL;
  const filtered = inflateSync(readPixelChunks(png));
  if (filtered.length !== (rowBytes + 1) * height) throw new Error('The PNG has the wrong number of pixels');
  return { width, height, pixels: new Uint32Array(removeFilters(filtered, rowBytes).buffer) };
};
