import type { ConnectionStatus } from '@volt/interface';
import { type Accessor, createSignal } from 'solid-js';
import { addStylesheet } from './hotel-files/add-stylesheet.ts';
import { loadText } from './hotel-files/load-text.ts';

interface LoadingExtras {
  readonly waitingLines: Accessor<readonly string[]>;
  readonly loadPhoto: () => void;
}

const PHOTO_COUNT = 8;
const LONG_WAIT_MILLISECONDS = 1000;

const startAnywhere = (lines: readonly string[]): readonly string[] => {
  const start = Math.floor(Math.random() * lines.length);
  return [...lines.slice(start), ...lines.slice(0, start)];
};

export const createLoadingExtras = (packedUrl: string, status: Accessor<ConnectionStatus>): LoadingExtras => {
  const photoNumber = Math.ceil(Math.random() * PHOTO_COUNT);
  const [waitingLines, setWaitingLines] = createSignal<readonly string[]>([]);
  const loadPhoto = (): void => {
    addStylesheet(`${packedUrl}/loading-screen.css`);
    addStylesheet(`${packedUrl}/loading-photo-${photoNumber}.css`);
  };
  const loadWaitingLines = async (): Promise<void> => {
    const text = await loadText(`${packedUrl}/waiting-lines.txt`);
    setWaitingLines(startAnywhere(text.split('\n').filter((line) => line.trim() !== '')));
  };
  setTimeout(() => {
    if (status() !== 'connecting') return;
    loadPhoto();
    void loadWaitingLines();
  }, LONG_WAIT_MILLISECONDS);
  return { waitingLines, loadPhoto };
};
