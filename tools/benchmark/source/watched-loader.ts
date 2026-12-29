import type { AssetBundle, BundleLoader } from '@volt/assets';

const QUIET_MILLISECONDS = 300;

export class WatchedLoader {
  readonly #loader: BundleLoader;
  readonly #missingUrls = new Set<string>();
  #pendingCount = 0;
  #lastChangeAt = 0;

  constructor(loader: BundleLoader) {
    this.#loader = loader;
  }

  get missingUrls(): ReadonlySet<string> {
    return this.#missingUrls;
  }

  get lastChangeAt(): number {
    return this.#lastChangeAt;
  }

  isQuiet(now: number): boolean {
    return this.#pendingCount === 0 && now - this.#lastChangeAt > QUIET_MILLISECONDS;
  }

  expectArt(): void {
    this.#change(0);
  }

  readonly load = async (url: string): Promise<AssetBundle | undefined> => {
    this.#change(1);
    const bundle = await this.#loader.load(url);
    this.#change(-1);
    if (!bundle) this.#missingUrls.add(url);
    return bundle;
  };

  #change(difference: number): void {
    this.#pendingCount += difference;
    this.#lastChangeAt = performance.now();
  }
}
