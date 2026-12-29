import { type Accessor, createSignal } from 'solid-js';
import { addStylesheet } from './add-stylesheet.ts';
import { loadText } from './load-text.ts';

interface LoadingExtras {
  readonly waitingLines: Accessor<readonly string[]>;
  readonly loadPhoto: () => void;
  readonly loadWaitingLines: () => Promise<void>;
}

const PHOTO_COUNT = 8;

const startAnywhere = (lines: readonly string[]): readonly string[] => {
  const start = Math.floor(Math.random() * lines.length);
  return [...lines.slice(start), ...lines.slice(0, start)];
};

export const createLoadingExtras = (packedUrl: string): LoadingExtras => {
  const photoNumber = Math.ceil(Math.random() * PHOTO_COUNT);
  const [waitingLines, setWaitingLines] = createSignal<readonly string[]>([]);
  return {
    waitingLines,
    loadPhoto: () => {
      addStylesheet(`${packedUrl}/loading-screen.css`);
      addStylesheet(`${packedUrl}/loading-photo-${photoNumber}.css`);
    },
    loadWaitingLines: async () => {
      const text = await loadText(`${packedUrl}/waiting-lines.txt`);
      setWaitingLines(startAnywhere(text.split('\n').filter((line) => line.trim() !== '')));
    },
  };
};
