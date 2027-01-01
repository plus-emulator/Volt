import { inflateSync } from 'node:zlib';

const SIGNATURE = '\u0089PNG\r\n\u001A\n';
const HEADER_START = 16;
const CHUNK_OVERHEAD = 12;
const EIGHT_BIT_RGBA = '8,6,0,0,0';
const INDEXED = /^([1248]),3,0,0,0$/;
const RGBA_BYTES = 4;
const RGB_BYTES = 3;
const OPAQUE = 255;

export interface Picture {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint32Array;
}

export const checkSignature = (png: Buffer): void => {
  if (!png.toString('latin1').startsWith(SIGNATURE)) throw new Error('The image is not a PNG');
};

const readChunks = (png: Buffer, wantedType: string): Buffer => {
  const chunks: Buffer[] = [];
  let position = SIGNATURE.length;
  while (position < png.length) {
    const length = png.readUInt32BE(position);
    const start = position + 8;
    if (png.toString('latin1', position + 4, start) === wantedType) chunks.push(png.subarray(start, start + length));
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
  const pixelBytes = rowAbove.length - filteredRow.length;
  const row = new Uint8Array(rowAbove.length);
  for (const [position, difference] of filteredRow.entries()) {
    const target = position + pixelBytes;
    row[target] = difference + predict(row[position] ?? 0, rowAbove[target] ?? 0, rowAbove[position] ?? 0);
  }
  return row;
};

const readRows = (png: Buffer, rowBytes: number, pixelBytes: number): Uint8Array<ArrayBuffer> => {
  const height = png.readUInt32BE(HEADER_START + 4);
  const filtered = inflateSync(readChunks(png, 'IDAT'));
  if (filtered.length !== (rowBytes + 1) * height) throw new Error('The PNG has the wrong number of pixels');
  const rows = new Uint8Array(rowBytes * height);
  let paddedRow = new Uint8Array(pixelBytes + rowBytes);
  for (let row = 0; row < height; row += 1) {
    const start = row * (rowBytes + 1);
    paddedRow = removeFilter(filtered.readUInt8(start), filtered.subarray(start + 1, start + 1 + rowBytes), paddedRow);
    rows.set(paddedRow.subarray(pixelBytes), row * rowBytes);
  }
  return rows;
};

const readPalette = (png: Buffer): Uint32Array => {
  const colors = readChunks(png, 'PLTE');
  const opacities = readChunks(png, 'tRNS');
  return Uint32Array.from({ length: colors.length / RGB_BYTES }, (_color, index) => {
    const start = index * RGB_BYTES;
    const opacity = opacities[index] ?? OPAQUE;
    return ((opacity << 24) | (colors.readUInt8(start + 2) << 16) | colors.readUInt16LE(start)) >>> 0;
  });
};

const readIndexedPixels = (png: Buffer, width: number, bitDepth: number): Uint32Array => {
  const rowBytes = Math.ceil((width * bitDepth) / 8);
  const rows = readRows(png, rowBytes, 1);
  const palette = readPalette(png);
  return Uint32Array.from({ length: (rows.length / rowBytes) * width }, (_pixel, position) => {
    const firstBit = (position % width) * bitDepth;
    const packed = rows[Math.floor(position / width) * rowBytes + (firstBit >> 3)] ?? 0;
    const index = (packed >> (8 - bitDepth - (firstBit % 8))) & (2 ** bitDepth - 1);
    return palette[index] ?? 0;
  });
};

export const readPng = (png: Buffer): Picture => {
  checkSignature(png);
  const width = png.readUInt32BE(HEADER_START);
  const height = png.readUInt32BE(HEADER_START + 4);
  const colorFormat = png.subarray(HEADER_START + 8, HEADER_START + 13).join();
  const bitDepth = Number(INDEXED.exec(colorFormat)?.[1] ?? 0);
  if (bitDepth > 0) return { width, height, pixels: readIndexedPixels(png, width, bitDepth) };
  if (colorFormat !== EIGHT_BIT_RGBA) throw new Error('Only indexed and 8-bit RGBA PNG images are supported');
  return { width, height, pixels: new Uint32Array(readRows(png, width * RGBA_BYTES, RGBA_BYTES).buffer) };
};
