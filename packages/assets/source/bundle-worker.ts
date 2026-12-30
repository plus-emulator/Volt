import type { AssetBundle } from './asset-bundle.ts';
import { decodeBundle } from './decode-bundle.ts';

const LONGEST_WAIT_MILLISECONDS = 60_000;

export interface BundleRequest {
  readonly firstNumber: number;
  readonly urls: readonly string[];
}

export interface BundleReply {
  readonly number: number;
  readonly bundle: AssetBundle | undefined;
}

const loadBundle = async (url: string): Promise<AssetBundle | undefined> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(LONGEST_WAIT_MILLISECONDS) });
  return response.ok ? decodeBundle(await response.arrayBuffer()) : undefined;
};

const answer = async (number: number, url: string): Promise<void> => {
  const bundle = await loadBundle(url).catch(() => undefined);
  const reply: BundleReply = { number, bundle };
  self.postMessage(reply, { transfer: bundle ? [bundle.colorIndexes.buffer, bundle.palette.buffer] : [] });
};

self.addEventListener('message', ({ data: { firstNumber, urls } }: MessageEvent<BundleRequest>) => {
  for (const [index, url] of urls.entries()) void answer(firstNumber + index, url);
});
