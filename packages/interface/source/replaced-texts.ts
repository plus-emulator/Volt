import type { TextReplacer } from './text-replacing.ts';

export interface HotelTextTable {
  readonly get: (key: string) => string | undefined;
  readonly getOriginal: (key: string) => string | undefined;
}

export class ReplacedTexts extends Map<string, string> implements HotelTextTable {
  readonly #replacer: TextReplacer;

  constructor(texts: Iterable<readonly [string, string]>, replacer: TextReplacer) {
    super(texts);
    this.#replacer = replacer;
  }

  override get(key: string): string | undefined {
    const text = super.get(key);
    return text && this.#replacer.show(text);
  }

  getOriginal(key: string): string | undefined {
    return super.get(key);
  }
}
