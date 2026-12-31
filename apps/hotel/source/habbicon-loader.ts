import type { BundleLoader } from '@volt/assets';
import { type HabbiconArt, readHabbicons, readSpriteAssets, type SpriteAsset } from '@volt/scene';
import { keepLoaded } from './keep-loaded.ts';

interface HabbiconBundle {
  readonly habbicons: ReadonlyMap<number, HabbiconArt>;
  readonly pictures: ReadonlyMap<string, SpriteAsset>;
}

const NO_BUNDLE: HabbiconBundle = { habbicons: new Map(), pictures: new Map() };

export class HabbiconLoader {
  readonly #loadBundle: () => Promise<HabbiconBundle>;

  constructor(loader: BundleLoader, url: string) {
    this.#loadBundle = keepLoaded(async (forget) => {
      const bundle = await loader.load(url);
      if (bundle) return { habbicons: readHabbicons(bundle), pictures: readSpriteAssets(bundle) };
      forget();
      return NO_BUNDLE;
    });
  }

  readonly load = async (habbiconId: number): Promise<HabbiconArt | undefined> => {
    return (await this.#loadBundle()).habbicons.get(habbiconId);
  };

  readonly loadPicture = async (habbiconId: number, isPlain: boolean): Promise<SpriteAsset | undefined> => {
    const { pictures } = await this.#loadBundle();
    return (isPlain ? pictures.get(`plain-${habbiconId}`) : undefined) ?? pictures.get(String(habbiconId));
  };

  readonly loadSetIcon = async (setId: number): Promise<SpriteAsset | undefined> => {
    return (await this.#loadBundle()).pictures.get(`set-${setId}`);
  };
}
