type LoadingSound = Promise<AudioBuffer | undefined>;

const MOST_KEPT_SOUNDS = 8;

export class SoundLibrary {
  readonly #decode: (file: ArrayBuffer) => Promise<AudioBuffer>;
  readonly #sounds = new Map<string, LoadingSound>();

  constructor(decode: (file: ArrayBuffer) => Promise<AudioBuffer>) {
    this.#decode = decode;
  }

  load(url: string): LoadingSound {
    const sound = this.#sounds.get(url) ?? this.#download(url);
    this.#sounds.delete(url);
    this.#sounds.set(url, sound);
    const [oldestUrl] = this.#sounds.keys();
    if (this.#sounds.size > MOST_KEPT_SOUNDS && oldestUrl) this.#sounds.delete(oldestUrl);
    return sound;
  }

  async #download(url: string): LoadingSound {
    try {
      const response = await fetch(url);
      return response.ok ? await this.#decode(await response.arrayBuffer()) : undefined;
    } catch {
      this.#sounds.delete(url);
      return undefined;
    }
  }
}
