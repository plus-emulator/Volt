import type { ConnectionStatus } from '@volt/interface';
import { type Accessor, createSignal } from 'solid-js';
import { addStylesheet, keepStylesheetReady } from './hotel-files/add-stylesheet.ts';
import { loadText } from './hotel-files/load-text.ts';
import { keepChoice, readChoice } from './kept-choices/kept-choice.ts';

interface LoadingExtras {
  readonly waitingLines: Accessor<readonly string[]>;
  readonly loadPhoto: () => void;
}

const PHOTO_COUNT = 8;
const PHOTO_NUMBER = /^[1-8]$/;
const READY_PHOTO_KEY = 'loading-photo';
const LONG_WAIT_MILLISECONDS = 1000;
const FIRST_ROOM_MILLISECONDS = 10_000;
const LARGE_FILE_BYTES = 50_000;
const SLOW_FILE_MILLISECONDS = 200;

const startAnywhere = (lines: readonly string[]): readonly string[] => {
  const start = Math.floor(Math.random() * lines.length);
  return [...lines.slice(start), ...lines.slice(0, start)];
};

const pickPhoto = (): string => String(Math.ceil(Math.random() * PHOTO_COUNT));

const isSlowFile = (file: PerformanceEntry): boolean =>
  file instanceof PerformanceResourceTiming &&
  file.encodedBodySize > LARGE_FILE_BYTES &&
  file.responseEnd - file.responseStart > SLOW_FILE_MILLISECONDS;

const isLineSlow = (): boolean => performance.getEntriesByType('resource').some(isSlowFile);

export const createLoadingExtras = (packedUrl: string, status: Accessor<ConnectionStatus>): LoadingExtras => {
  const readyPhoto = readChoice(READY_PHOTO_KEY);
  const isPhotoReady = PHOTO_NUMBER.test(readyPhoto);
  const [waitingLines, setWaitingLines] = createSignal<readonly string[]>([]);
  const locatePhoto = (photo: string): readonly string[] => [
    `${packedUrl}/loading-screen.css`,
    `${packedUrl}/loading-photo-${photo}.css`,
  ];
  const shownPhoto = locatePhoto(isPhotoReady ? readyPhoto : pickPhoto());
  const loadPhoto = (): void => {
    for (const url of shownPhoto) addStylesheet(url, 'low');
  };
  const loadWaitingLines = async (): Promise<void> => {
    const text = await loadText(`${packedUrl}/waiting-lines.txt`);
    setWaitingLines(startAnywhere(text.split('\n').filter((line) => line.trim() !== '')));
  };
  const readyNextPhoto = (): void => {
    const nextPhoto = pickPhoto();
    for (const url of locatePhoto(nextPhoto)) keepStylesheetReady(url);
    keepChoice(READY_PHOTO_KEY, nextPhoto);
  };
  if (isPhotoReady || !isLineSlow()) loadPhoto();
  setTimeout(() => {
    if (status() !== 'connecting') return;
    loadPhoto();
    void loadWaitingLines();
  }, LONG_WAIT_MILLISECONDS);
  setTimeout(readyNextPhoto, FIRST_ROOM_MILLISECONDS);
  return { waitingLines, loadPhoto };
};
