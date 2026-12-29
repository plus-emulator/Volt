import type { BundleLoader } from '@volt/assets';
import { type HabbiconArt, readHabbicons } from '@volt/scene';

export class HabbiconLoader {
  readonly #loader: BundleLoader;
  readonly #url: string;
  #art: Promise<ReadonlyMap<number, HabbiconArt>> | undefined;

  constructor(loader: BundleLoader, url: string) {
    this.#loader = loader;
    this.#url = url;
  }

  readonly load = async (habbiconId: number): Promise<HabbiconArt | undefined> => {
    this.#art ??= this.#loadArt();
    return (await this.#art).get(habbiconId);
  };

  async #loadArt(): Promise<ReadonlyMap<number, HabbiconArt>> {
    const bundle = await this.#loader.load(this.#url);
    return bundle ? readHabbicons(bundle) : new Map();
  }
}
