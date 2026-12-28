const UTF8_ENCODER = new TextEncoder();
const FRAME_SIZE_BYTES = 4;
const INITIAL_CAPACITY = 64;

export class PacketWriter {
  #bytes = new Uint8Array(INITIAL_CAPACITY);
  #view = new DataView(this.#bytes.buffer);
  #length = FRAME_SIZE_BYTES;

  constructor(header: number) {
    this.#view.setUint16(this.#reserve(2), header);
  }

  writeBoolean(isTrue: boolean): this {
    this.#view.setUint8(this.#reserve(1), isTrue ? 1 : 0);
    return this;
  }

  writeInteger(value: number): this {
    this.#view.setInt32(this.#reserve(4), value);
    return this;
  }

  writeString(text: string): this {
    const encodedText = UTF8_ENCODER.encode(text);
    this.#view.setUint16(this.#reserve(2), encodedText.byteLength);
    this.#bytes.set(encodedText, this.#reserve(encodedText.byteLength));
    return this;
  }

  finish(): Uint8Array<ArrayBuffer> {
    this.#view.setInt32(0, this.#length - FRAME_SIZE_BYTES);
    return this.#bytes.subarray(0, this.#length);
  }

  #reserve(byteCount: number): number {
    const start = this.#length;
    this.#length += byteCount;
    if (this.#length > this.#bytes.byteLength) this.#grow();
    return start;
  }

  #grow(): void {
    const grownBytes = new Uint8Array(this.#length * 2);
    grownBytes.set(this.#bytes);
    this.#bytes = grownBytes;
    this.#view = new DataView(grownBytes.buffer);
  }
}
