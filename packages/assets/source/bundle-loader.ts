import type { AssetBundle } from './asset-bundle.ts';

export class BundleLoader {
  readonly #worker = new Worker(new URL('./bundle-worker.ts', import.meta.url), { type: 'module' });
  readonly #bundles = new Map<string, Promise<AssetBundle | undefined>>();

  load(url: string): Promise<AssetBundle | undefined> {
    const knownBundle = this.#bundles.get(url);
    if (knownBundle) return knownBundle;
    const bundle = this.#request(url);
    this.#bundles.set(url, bundle);
    return bundle;
  }

  #request(url: string): Promise<AssetBundle | undefined> {
    const { port1: answerPort, port2: replyPort } = new MessageChannel();
    return new Promise((resolve) => {
      answerPort.addEventListener(
        'message',
        ({ data: bundle }: MessageEvent<AssetBundle | undefined>) => {
          answerPort.close();
          resolve(bundle);
        },
        { once: true },
      );
      answerPort.start();
      this.#worker.postMessage(url, [replyPort]);
    });
  }
}
