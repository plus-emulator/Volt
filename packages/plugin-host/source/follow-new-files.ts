import { loadPluginManifest } from './plugin-manifest.ts';

export type NewFiles = 'coming' | 'late' | 'ready';

interface AwaitedFiles {
  readonly folderUrl: string;
  readonly messages: number;
  readonly endSignal: AbortSignal;
  readonly onChange: (newFiles: NewFiles) => void;
}

const QUICK_MILLISECONDS = 15_000;
const QUICK_TURNS = 20;
const SLOW_MILLISECONDS = 120_000;

const hasFiles = async ({ folderUrl, messages }: AwaitedFiles): Promise<boolean> => {
  try {
    return (await loadPluginManifest(folderUrl)).messages === messages;
  } catch {
    return false;
  }
};

export const followNewFiles = (files: AwaitedFiles): void => {
  const { endSignal, onChange } = files;
  const ask = async (turn: number): Promise<void> => {
    const isReady = !document.hidden && (await hasFiles(files));
    if (endSignal.aborted) return;
    if (isReady) {
      onChange('ready');
      return;
    }
    if (turn === 0) onChange('coming');
    if (turn === QUICK_TURNS) onChange('late');
    const timer = setTimeout(() => void ask(turn + 1), turn < QUICK_TURNS ? QUICK_MILLISECONDS : SLOW_MILLISECONDS);
    endSignal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  };
  void ask(0);
};
