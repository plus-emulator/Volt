import { deflateSync } from 'node:zlib';

interface FontTable {
  readonly tag: Buffer;
  readonly checksum: Buffer;
  readonly length: number;
  readonly stored: Buffer;
}

const SIGNATURE = Buffer.from('wOFF', 'latin1');
const BEST_COMPRESSION = 9;
const FONT_HEADER_BYTES = 12;
const FONT_ENTRY_BYTES = 16;
const HEADER_BYTES = 44;
const ENTRY_BYTES = 20;
const ALIGNMENT = 4;

const align = (bytes: number): number => Math.ceil(bytes / ALIGNMENT) * ALIGNMENT;

const readTables = (font: Buffer): readonly FontTable[] =>
  Array.from({ length: font.readUInt16BE(4) }, (_table, position) => {
    const entry = FONT_HEADER_BYTES + position * FONT_ENTRY_BYTES;
    const start = font.readUInt32BE(entry + 8);
    const length = font.readUInt32BE(entry + 12);
    const content = font.subarray(start, start + length);
    const packed = deflateSync(content, { level: BEST_COMPRESSION });
    return {
      tag: font.subarray(entry, entry + 4),
      checksum: font.subarray(entry + 4, entry + 8),
      length,
      stored: packed.length < length ? packed : content,
    };
  });

const writeHeader = (font: Buffer, tables: readonly FontTable[], totalBytes: number): Buffer => {
  const header = Buffer.alloc(HEADER_BYTES);
  SIGNATURE.copy(header);
  font.copy(header, 4, 0, 4);
  header.writeUInt32BE(totalBytes, 8);
  header.writeUInt16BE(tables.length, 12);
  const unpackedBytes = tables.reduce((bytes, { length }) => bytes + align(length), 0);
  header.writeUInt32BE(FONT_HEADER_BYTES + tables.length * FONT_ENTRY_BYTES + unpackedBytes, 16);
  return header;
};

export const writeWoff = (font: Buffer): Buffer => {
  const tables = readTables(font);
  const directory = Buffer.alloc(tables.length * ENTRY_BYTES);
  const contents: Buffer[] = [];
  let offset = HEADER_BYTES + directory.length;
  for (const [position, { checksum, length, stored, tag }] of tables.entries()) {
    const entry = position * ENTRY_BYTES;
    tag.copy(directory, entry);
    directory.writeUInt32BE(offset, entry + 4);
    directory.writeUInt32BE(stored.length, entry + 8);
    directory.writeUInt32BE(length, entry + 12);
    checksum.copy(directory, entry + 16);
    contents.push(stored, Buffer.alloc(align(stored.length) - stored.length));
    offset += align(stored.length);
  }
  return Buffer.concat([writeHeader(font, tables, offset), directory, ...contents]);
};
