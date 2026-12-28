import type { PacketReader } from './packet-reader.ts';

const FORMAT_MASK = 0xff;
const LIMITED_EDITION_MASK = 0xff00;

export interface FurnitureState {
  readonly value: string;
  readonly properties: ReadonlyMap<string, string>;
  readonly texts: readonly string[];
  readonly numbers: readonly number[];
  readonly limitedEdition: LimitedEdition | undefined;
}

interface LimitedEdition {
  readonly serialNumber: number;
  readonly seriesSize: number;
}

type FurnitureContent = Omit<FurnitureState, 'limitedEdition'>;

const EMPTY_CONTENT: FurnitureContent = { value: '', properties: new Map(), texts: [], numbers: [] };

const readString = (reader: PacketReader): string => reader.readString();
const readInteger = (reader: PacketReader): number => reader.readInteger();
const readProperty = (reader: PacketReader): [string, string] => [reader.readString(), reader.readString()];

const readProperties = (reader: PacketReader): FurnitureContent => {
  const properties = new Map(reader.readList(readProperty));
  return { ...EMPTY_CONTENT, value: properties.get('state') ?? '', properties };
};

const readHighScoreEntry = (reader: PacketReader): string => {
  const score = reader.readInteger();
  return `${score}\t${reader.readList(readString).join(', ')}`;
};

const readHighScore = (reader: PacketReader): FurnitureContent => {
  const value = reader.readString();
  const numbers = [reader.readInteger(), reader.readInteger()];
  return { ...EMPTY_CONTENT, value, numbers, texts: reader.readList(readHighScoreEntry) };
};

const readCrackable = (reader: PacketReader): FurnitureContent => ({
  ...EMPTY_CONTENT,
  value: reader.readString(),
  numbers: [reader.readInteger(), reader.readInteger()],
});

const readTexts = (reader: PacketReader): FurnitureContent => {
  const texts = reader.readList(readString);
  return { ...EMPTY_CONTENT, value: texts[0] ?? '', texts };
};

const readNumbers = (reader: PacketReader): FurnitureContent => {
  const numbers = reader.readList(readInteger);
  return { ...EMPTY_CONTENT, value: String(numbers[0] ?? ''), numbers };
};

const CONTENT_READERS: ReadonlyMap<number, (reader: PacketReader) => FurnitureContent> = new Map([
  [0, (reader: PacketReader) => ({ ...EMPTY_CONTENT, value: reader.readString() })],
  [1, readProperties],
  [2, readTexts],
  [3, (reader: PacketReader) => ({ ...EMPTY_CONTENT, value: reader.readString(), numbers: [reader.readInteger()] })],
  [4, () => EMPTY_CONTENT],
  [5, readNumbers],
  [6, readHighScore],
  [7, readCrackable],
]);

const readLimitedEdition = (reader: PacketReader): LimitedEdition => ({
  serialNumber: reader.readInteger(),
  seriesSize: reader.readInteger(),
});

export const readFurnitureState = (reader: PacketReader): FurnitureState => {
  const format = reader.readInteger();
  const readContent = CONTENT_READERS.get(format & FORMAT_MASK);
  if (!readContent) throw new RangeError(`Furniture state format ${format} is unknown`);
  const content = readContent(reader);
  const isLimitedEdition = (format & LIMITED_EDITION_MASK) !== 0;
  return { ...content, limitedEdition: isLimitedEdition ? readLimitedEdition(reader) : undefined };
};
