const HEADER_BYTES = 12;
const ENTRY_BYTES = 16;
const WINDOWS_PLATFORM = 3;
const LAST_CHARACTER = 0xffff;

export type FontTables = ReadonlyMap<string, Buffer>;

export const readFontTables = (font: Buffer): FontTables =>
  new Map(
    Array.from({ length: font.readUInt16BE(4) }, (_table, position) => {
      const entry = HEADER_BYTES + position * ENTRY_BYTES;
      const start = font.readUInt32BE(entry + 8);
      return [font.toString('latin1', entry, entry + 4), font.subarray(start, start + font.readUInt32BE(entry + 12))];
    }),
  );

export const getTable = (tables: FontTables, name: string): Buffer => {
  const table = tables.get(name);
  if (!table) throw new Error(`The font has no table ${name}`);
  return table;
};

const findCharacterTable = (table: Buffer): Buffer => {
  const entry = Array.from({ length: table.readUInt16BE(2) }, (_entry, position) => 4 + position * 8).find(
    (start) => table.readUInt16BE(start) === WINDOWS_PLATFORM,
  );
  if (entry === undefined) throw new Error('The font has no Windows character table');
  return table.subarray(table.readUInt32BE(entry + 4));
};

export const readGlyphNumbers = (tables: FontTables): ReadonlyMap<number, number> => {
  const table = findCharacterTable(getTable(tables, 'cmap'));
  const listBytes = table.readUInt16BE(6);
  const glyphNumbers = new Map<number, number>();
  for (let segment = 0; segment < listBytes; segment += 2) {
    const last = table.readUInt16BE(14 + segment);
    const first = table.readUInt16BE(16 + listBytes + segment);
    const shift = table.readUInt16BE(16 + 2 * listBytes + segment);
    const rangeByte = 16 + 3 * listBytes + segment;
    const range = table.readUInt16BE(rangeByte);
    for (let character = first; character <= last && character < LAST_CHARACTER; character += 1) {
      const listed = range === 0 ? character : table.readUInt16BE(rangeByte + range + 2 * (character - first));
      if (listed !== 0) glyphNumbers.set(character, (listed + shift) % (LAST_CHARACTER + 1));
    }
  }
  return glyphNumbers;
};

export const readOutlines = (tables: FontTables): readonly Buffer[] => {
  const outlines = getTable(tables, 'glyf');
  const places = getTable(tables, 'loca');
  const hasLongPlaces = getTable(tables, 'head').readUInt16BE(50) === 1;
  const readPlace = (glyph: number): number =>
    hasLongPlaces ? places.readUInt32BE(glyph * 4) : places.readUInt16BE(glyph * 2) * 2;
  return Array.from({ length: getTable(tables, 'maxp').readUInt16BE(4) }, (_glyph, glyph) =>
    outlines.subarray(readPlace(glyph), readPlace(glyph + 1)),
  );
};
