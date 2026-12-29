const UTF8_ENCODER = new TextEncoder();
const FRAME_SIZE_BYTES = 4;
const INITIAL_CAPACITY = 64;
const LARGEST_STRING_BYTES = 0xffff;

export interface SpokenText {
  readonly accountId: number;
  readonly text: string;
}

export class PacketWriter {
  #bytes = new Uint8Array(INITIAL_CAPACITY);
  #view = new DataView(this.#bytes.buffer);
  #length = FRAME_SIZE_BYTES;

  constructor(header: number) {
    const start = this.#reserve(2);
    this.#view.setUint16(start, header);
  }

  writeBoolean(isTrue: boolean): this {
    const start = this.#reserve(1);
    this.#view.setUint8(start, isTrue ? 1 : 0);
    return this;
  }

  writeByte(value: number): this {
    const start = this.#reserve(1);
    this.#view.setUint8(start, value);
    return this;
  }

  writeShort(value: number): this {
    const start = this.#reserve(2);
    this.#view.setInt16(start, value);
    return this;
  }

  writeInteger(value: number): this {
    const start = this.#reserve(4);
    this.#view.setInt32(start, value);
    return this;
  }

  writeIntegerList(values: readonly number[]): this {
    this.writeInteger(values.length);
    for (const value of values) this.writeInteger(value);
    return this;
  }

  writeString(text: string): this {
    const encodedText = UTF8_ENCODER.encode(text);
    if (encodedText.byteLength > LARGEST_STRING_BYTES) {
      throw new RangeError(`A packet string cannot hold ${encodedText.byteLength} bytes`);
    }
    const start = this.#reserve(2 + encodedText.byteLength);
    this.#view.setUint16(start, encodedText.byteLength);
    this.#bytes.set(encodedText, start + 2);
    return this;
  }

  writeLongString(text: string): this {
    const encodedText = UTF8_ENCODER.encode(text);
    this.writeInteger(encodedText.byteLength);
    const start = this.#reserve(encodedText.byteLength);
    this.#bytes.set(encodedText, start);
    return this;
  }

  writeNumberedStrings(texts: readonly string[]): this {
    for (const [position, text] of texts.entries()) this.writeInteger(position + 1).writeString(text);
    return this;
  }

  writeStringList(texts: readonly string[]): this {
    this.writeInteger(texts.length);
    for (const text of texts) this.writeString(text);
    return this;
  }

  writeSpokenTexts(spokenTexts: readonly SpokenText[]): this {
    this.writeInteger(spokenTexts.length);
    for (const { accountId, text } of spokenTexts) this.writeInteger(accountId).writeString(text);
    return this;
  }

  writeHashedIds(hashes: ReadonlyMap<string, number>): this {
    this.writeInteger(hashes.size);
    for (const [id, hash] of hashes) this.writeString(id).writeInteger(hash);
    return this;
  }

  writeWith<Content>(write: (writer: this, content: Content) => void, content: Content): this {
    write(this, content);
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
