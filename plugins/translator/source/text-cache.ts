import { isListOf, isText, type PluginApi } from '@volt/plugin-api';

const STORAGE_KEY = 'texts';
const MOST_CHARACTERS = 100 * 1024;
const SAVE_MILLISECONDS = 5000;
const PAIR_LENGTH = 2;

const isStoredList = isListOf(isListOf(isText));

const measure = (key: string, text: string): number => JSON.stringify([key, text]).length + 1;

export class TextCache {
  readonly #hotel: Pick<PluginApi, 'storage' | 'wait'>;
  readonly #texts = new Map<string, string>();
  #characterCount = 0;
  #isSaving = false;

  constructor(hotel: Pick<PluginApi, 'storage' | 'wait'>) {
    this.#hotel = hotel;
    for (const entry of hotel.storage.read(STORAGE_KEY, isStoredList) ?? []) {
      const [key = '', text = ''] = entry;
      if (entry.length === PAIR_LENGTH) this.#keep(key, text);
    }
    this.#dropOldest();
  }

  find(languages: string, hash: string): string | undefined {
    const key = `${languages} ${hash}`;
    const text = this.#texts.get(key);
    if (text !== undefined) this.#keep(key, text);
    return text;
  }

  add(languages: string, hash: string, text: string): void {
    this.#keep(`${languages} ${hash}`, text);
    this.#dropOldest();
    if (this.#isSaving) return;
    this.#isSaving = true;
    this.#hotel.wait(SAVE_MILLISECONDS, () => {
      this.#isSaving = false;
      this.#hotel.storage.write(STORAGE_KEY, [...this.#texts]);
    });
  }

  #keep(key: string, text: string): void {
    this.#drop(key);
    this.#texts.set(key, text);
    this.#characterCount += measure(key, text);
  }

  #drop(key: string): void {
    const text = this.#texts.get(key);
    if (text === undefined) return;
    this.#texts.delete(key);
    this.#characterCount -= measure(key, text);
  }

  #dropOldest(): void {
    for (const key of this.#texts.keys()) {
      if (this.#characterCount <= MOST_CHARACTERS) return;
      this.#drop(key);
    }
  }
}
