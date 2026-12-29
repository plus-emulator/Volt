import type { AssetBundle } from './asset-bundle.ts';
import { decodeBundle } from './decode-bundle.ts';

const loadBundle = async (url: string): Promise<AssetBundle | undefined> => {
  const response = await fetch(url);
  return response.ok ? decodeBundle(await response.arrayBuffer()) : undefined;
};

const answer = async (url: string, reply: MessagePort): Promise<void> => {
  const bundle = await loadBundle(url).catch(() => undefined);
  reply.postMessage(bundle, bundle ? [bundle.colorIndexes.buffer, bundle.palette.buffer] : []);
};

self.addEventListener('message', ({ data: url, ports: [reply] }: MessageEvent<string>) => {
  if (reply) void answer(url, reply);
});
