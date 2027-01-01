const UTF8_DECODER = new TextDecoder();

export class PacketReader {
  readonly #bytes: Uint8Array;
  readonly #view: DataView;
  #position = 0;

  constructor(bytes: Uint8Array) {
    this.#bytes = bytes;
    this.#view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  get remainingBytes(): number {
    return this.#bytes.byteLength - this.#position;
  }

  readBoolean(): boolean {
    return this.#view.getUint8(this.#advance(1)) === 1;
  }

  readByte(): number {
    return this.#view.getUint8(this.#advance(1));
  }

  readShort(): number {
    return this.#view.getInt16(this.#advance(2));
  }

  readInteger(): number {
    return this.#view.getInt32(this.#advance(4));
  }

  readLong(): number {
    return Number(this.#view.getBigInt64(this.#advance(8)));
  }

  readFloat(): number {
    return this.#view.getFloat32(this.#advance(4));
  }

  readDouble(): number {
    return this.#view.getFloat64(this.#advance(8));
  }

  readString(): string {
    return this.#readText(this.#view.getUint16(this.#advance(2)));
  }

  readLongString(): string {
    return this.#readText(this.readInteger());
  }

  readDecimal(): number {
    const text = this.readString();
    const decimal = Number(text);
    if (!Number.isFinite(decimal)) throw new RangeError(`Bad packet decimal: ${text}`);
    return decimal;
  }

  readList<Entry>(readEntry: (reader: PacketReader) => Entry): readonly Entry[] {
    const length = this.readInteger();
    if (length < 0 || length > this.remainingBytes) throw new RangeError(`A packet list cannot hold ${length} entries`);
    return Array.from({ length }, () => readEntry(this));
  }

  #readText(length: number): string {
    const start = this.#advance(length);
    return UTF8_DECODER.decode(this.#bytes.subarray(start, start + length));
  }

  #advance(length: number): number {
    const start = this.#position;
    if (length < 0 || length > this.#bytes.byteLength - start) {
      throw new RangeError(
        `A packet field of ${length} bytes at byte ${start} leaves the ${this.#bytes.byteLength} bytes of its packet`,
      );
    }
    this.#position += length;
    return start;
  }
}
