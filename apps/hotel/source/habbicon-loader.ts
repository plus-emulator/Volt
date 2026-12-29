import type { BundleLoader } from '@volt/assets';
import { type HabbiconArt, readHabbicons } from '@volt/scene';
import { keepLoaded } from './keep-loaded.ts';

export class HabbiconLoader {
  readonly #loadArt: () => Promise<ReadonlyMap<number, HabbiconArt>>;

  constructor(loader: BundleLoader, url: string) {
    this.#loadArt = keepLoaded(async (forget) => {
      const bundle = await loader.load(url);
      if (bundle) return readHabbicons(bundle);
      forget();
      return new Map();
    });
  }

  readonly load = async (habbiconId: number): Promise<HabbiconArt | undefined> => {
    return (await this.#loadArt()).get(habbiconId);
  };
}
