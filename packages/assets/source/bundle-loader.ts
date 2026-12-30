import type { AssetBundle } from './asset-bundle.ts';
import type { BundleReply, BundleRequest } from './bundle-worker.ts';

type Answer = (bundle: AssetBundle | undefined) => void;

export class BundleLoader {
  readonly failure: Promise<void>;
  readonly #worker = new Worker(new URL('./bundle-worker.ts', import.meta.url), { type: 'module' });
  readonly #waitingAnswers = new Map<number, Answer>();
  #requestedUrls: string[] = [];
  #nextNumber = 0;
  #hasFailed = false;

  constructor() {
    this.#worker.addEventListener('message', ({ data: { bundle, number } }: MessageEvent<BundleReply>) => {
      this.#waitingAnswers.get(number)?.(bundle);
      this.#waitingAnswers.delete(number);
    });
    this.failure = new Promise((resolve) => {
      this.#worker.addEventListener(
        'error',
        () => {
          this.#hasFailed = true;
          for (const answer of this.#waitingAnswers.values()) answer(undefined);
          this.#waitingAnswers.clear();
          resolve();
        },
        { once: true },
      );
    });
  }

  load(url: string): Promise<AssetBundle | undefined> {
    if (this.#hasFailed) return Promise.resolve(undefined);
    if (this.#requestedUrls.length === 0) queueMicrotask(() => this.#sendRequests());
    this.#requestedUrls.push(url);
    const number = this.#nextNumber;
    this.#nextNumber += 1;
    return new Promise((resolve) => this.#waitingAnswers.set(number, resolve));
  }

  #sendRequests(): void {
    const urls = this.#requestedUrls;
    this.#requestedUrls = [];
    const request: BundleRequest = { firstNumber: this.#nextNumber - urls.length, urls };
    this.#worker.postMessage(request, []);
  }
}
