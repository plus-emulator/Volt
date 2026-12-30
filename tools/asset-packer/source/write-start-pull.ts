const PLACE_AND_ADVANCE = 0x05;
const NO_REQUIRED_FEATURE = 0xffff;
const NUMBER_COUNT = 0x10000;

type Part = number | string;

const encode = (...parts: readonly Part[]): Buffer =>
  Buffer.concat(
    parts.map((part) => {
      if (typeof part === 'string') return Buffer.from(part, 'latin1');
      const bytes = Buffer.alloc(2);
      bytes.writeUInt16BE(part < 0 ? part + NUMBER_COUNT : part);
      return bytes;
    }),
  );

interface StartPull {
  readonly glyphCount: number;
  readonly pulledGlyphs: readonly number[];
  readonly distance: number;
}

export const writeStartPull = ({ distance, glyphCount, pulledGlyphs }: StartPull): Buffer => {
  const everyGlyph = encode(2, 1, 0, glyphCount - 1, 0);
  const pulled = encode(1, pulledGlyphs.length, ...pulledGlyphs.toSorted((first, second) => first - second));
  const skipAfterGlyph = Buffer.concat([encode(3, 1, 14, 1, 24, 0, 0), everyGlyph, pulled]);
  const pullFirst = Buffer.concat([encode(3, 0, 1, 16, 0, 1, 0, 1), pulled]);
  const chain = Buffer.concat([encode(8, 0, 2, 10, 10 + skipAfterGlyph.length), skipAfterGlyph, pullFirst]);
  const pull = Buffer.concat([encode(1, 0, 1, 8, 1, 10, PLACE_AND_ADVANCE, -distance, -distance), pulled]);
  const scripts = encode(1, 'DFLT', 8, 4, 0, 0, NO_REQUIRED_FEATURE, 1, 0);
  const features = encode(1, 'dist', 8, 0, 1, 0);
  const lookups = Buffer.concat([encode(2, 6, 6 + chain.length), chain, pull]);
  const scriptsByte = 10;
  const featuresByte = scriptsByte + scripts.length;
  return Buffer.concat([
    encode(1, 0, scriptsByte, featuresByte, featuresByte + features.length),
    scripts,
    features,
    lookups,
  ]);
};
