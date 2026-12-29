const SIGNATURE_BYTES = 8;
const CHUNK_OVERHEAD = 12;
const LAST_CHUNK = 'IEND';
const VISIBLE_CHUNKS: ReadonlySet<string> = new Set(['IHDR', 'PLTE', 'tRNS', 'IDAT', LAST_CHUNK]);

export const stripPng = (png: Buffer): Buffer => {
  const parts = [png.subarray(0, SIGNATURE_BYTES)];
  let position = SIGNATURE_BYTES;
  let name = '';
  while (name !== LAST_CHUNK) {
    const end = position + png.readUInt32BE(position) + CHUNK_OVERHEAD;
    name = png.toString('latin1', position + 4, position + 8);
    if (VISIBLE_CHUNKS.has(name)) parts.push(png.subarray(position, end));
    position = end;
  }
  return Buffer.concat(parts);
};
