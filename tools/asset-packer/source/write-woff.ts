import { deflateSync } from 'node:zlib';
import type { FontTables } from './font-tables.ts';

interface PackedTable {
  readonly name: string;
  readonly checksum: number;
  readonly length: number;
  readonly stored: Buffer;
}

const SIGNATURE = 'wOFF';
const TRUETYPE_OUTLINES = 0x00010000;
const BEST_COMPRESSION = 9;
const FONT_HEADER_BYTES = 12;
const FONT_ENTRY_BYTES = 16;
const HEADER_BYTES = 44;
const ENTRY_BYTES = 20;
const ALIGNMENT = 4;

const align = (bytes: number): number => Math.ceil(bytes / ALIGNMENT) * ALIGNMENT;

const sumTable = (content: Buffer): number => {
  const words = Buffer.concat([content], align(content.length));
  let sum = 0;
  for (let byte = 0; byte < words.length; byte += ALIGNMENT) sum = (sum + words.readUInt32BE(byte)) >>> 0;
  return sum;
};

const packTables = (tables: FontTables): readonly PackedTable[] =>
  [...tables]
    .toSorted(([first], [second]) => (first < second ? -1 : 1))
    .map(([name, content]) => {
      const packed = deflateSync(content, { level: BEST_COMPRESSION });
      const stored = packed.length < content.length ? packed : content;
      return { name, checksum: sumTable(content), length: content.length, stored };
    });

const writeHeader = (tables: readonly PackedTable[], totalBytes: number): Buffer => {
  const header = Buffer.alloc(HEADER_BYTES);
  header.write(SIGNATURE, 'latin1');
  header.writeUInt32BE(TRUETYPE_OUTLINES, 4);
  header.writeUInt32BE(totalBytes, 8);
  header.writeUInt16BE(tables.length, 12);
  const unpackedBytes = tables.reduce((bytes, { length }) => bytes + align(length), 0);
  header.writeUInt32BE(FONT_HEADER_BYTES + tables.length * FONT_ENTRY_BYTES + unpackedBytes, 16);
  return header;
};

export const writeWoff = (fontTables: FontTables): Buffer => {
  const tables = packTables(fontTables);
  const directory = Buffer.alloc(tables.length * ENTRY_BYTES);
  const contents: Buffer[] = [];
  let offset = HEADER_BYTES + directory.length;
  for (const [position, { checksum, length, name, stored }] of tables.entries()) {
    const entry = position * ENTRY_BYTES;
    directory.write(name, entry, 'latin1');
    directory.writeUInt32BE(offset, entry + 4);
    directory.writeUInt32BE(stored.length, entry + 8);
    directory.writeUInt32BE(length, entry + 12);
    directory.writeUInt32BE(checksum, entry + 16);
    contents.push(stored, Buffer.alloc(align(stored.length) - stored.length));
    offset += align(stored.length);
  }
  return Buffer.concat([writeHeader(tables, offset), directory, ...contents]);
};
