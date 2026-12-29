const SIZE_BYTES = 4;
const LARGEST_PACKET_BYTES = 0xffffff;

const joinBytes = (first: Uint8Array, second: Uint8Array): Uint8Array => {
  if (first.byteLength === 0) return second;
  const joined = new Uint8Array(first.byteLength + second.byteLength);
  joined.set(first);
  joined.set(second, first.byteLength);
  return joined;
};

export class PacketStream {
  #pendingBytes: Uint8Array = new Uint8Array();

  *split(chunk: Uint8Array): Generator<Uint8Array> {
    const bytes = joinBytes(this.#pendingBytes, chunk);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let position = 0;
    while (position + SIZE_BYTES <= bytes.byteLength) {
      const start = position + SIZE_BYTES;
      const size = view.getUint32(position);
      if (size > LARGEST_PACKET_BYTES) throw new RangeError(`A packet cannot hold ${size} bytes`);
      const end = start + size;
      if (end > bytes.byteLength) break;
      position = end;
      yield bytes.subarray(start, end);
    }
    this.#pendingBytes = bytes.slice(position);
  }
}
