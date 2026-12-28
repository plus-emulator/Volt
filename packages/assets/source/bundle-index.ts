const HEADER_BYTES = 20;
const SIGNATURE = 0x00_42_41_48;
const TEXT_DECODER = new TextDecoder();

interface BundleEntry {
  readonly mimeType: string;
  readonly compression: string;
  readonly offset: number;
  readonly storedLength: number;
}

export interface BundleFile {
  readonly mimeType: string;
  readonly content: Uint8Array<ArrayBuffer>;
}

const ENTRY_FIELD_TYPES = { mimeType: 'string', compression: 'string', offset: 'number', storedLength: 'number' };

const isBundleEntry = (value: unknown): value is BundleEntry => {
  if (typeof value !== 'object' || value === null) return false;
  const fields = new Map<string, unknown>(Object.entries(value));
  return Object.entries(ENTRY_FIELD_TYPES).every(([field, type]) => typeof fields.get(field) === type);
};

const inflate = async (stored: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> => {
  const inflated = new Blob([stored]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(inflated).arrayBuffer());
};

export const parseJson = (content: Uint8Array): unknown => JSON.parse(TEXT_DECODER.decode(content));

const readEntries = (index: unknown): readonly BundleEntry[] => {
  if (typeof index !== 'object' || index === null || !('entries' in index) || !Array.isArray(index.entries)) return [];
  return index.entries.filter(isBundleEntry);
};

export const unpackBundle = async (bundle: ArrayBuffer): Promise<readonly BundleFile[]> => {
  const header = new DataView(bundle, 0, HEADER_BYTES);
  if (header.getUint32(0, true) !== SIGNATURE) throw new Error('The file is not a HAB bundle');
  const payloadStart = HEADER_BYTES + header.getUint32(8, true);
  const index = parseJson(await inflate(new Uint8Array(bundle, HEADER_BYTES, payloadStart - HEADER_BYTES)));
  return Promise.all(
    readEntries(index).map(async ({ compression, mimeType, offset, storedLength }) => {
      const stored = new Uint8Array(bundle, payloadStart + offset, storedLength);
      return { mimeType, content: compression === 'deflate' ? await inflate(stored) : stored };
    }),
  );
};
