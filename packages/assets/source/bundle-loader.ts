import type { AssetBundle } from './asset-bundle.ts';

type Answer = (bundle: AssetBundle | undefined) => void;

export class BundleLoader {
  readonly failure: Promise<void>;
  readonly #worker = new Worker(new URL('./bundle-worker.ts', import.meta.url), { type: 'module' });
  readonly #waitingAnswers = new Set<Answer>();
  #hasFailed = false;

  constructor() {
    this.failure = new Promise((resolve) => {
      this.#worker.addEventListener(
        'error',
        () => {
          this.#hasFailed = true;
          for (const answer of this.#waitingAnswers) answer(undefined);
          resolve();
        },
        { once: true },
      );
    });
  }

  load(url: string): Promise<AssetBundle | undefined> {
    if (this.#hasFailed) return Promise.resolve(undefined);
    const { port1: answerPort, port2: replyPort } = new MessageChannel();
    return new Promise((resolve) => {
      const answer: Answer = (bundle) => {
        answerPort.close();
        this.#waitingAnswers.delete(answer);
        resolve(bundle);
      };
      this.#waitingAnswers.add(answer);
      answerPort.addEventListener(
        'message',
        ({ data: bundle }: MessageEvent<AssetBundle | undefined>) => answer(bundle),
        { once: true },
      );
      answerPort.start();
      this.#worker.postMessage(url, [replyPort]);
    });
  }
}
