import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

type ChestNewsKind = 'settingsSaved' | 'upgraded';

export const closeOnNews = (
  { chests }: WiredChestControls,
  kind: ChestNewsKind,
  close: () => void,
): ((request: () => void) => void) => {
  const news = followSource(chests, ({ content }) => content.news);
  let isWaiting = false;
  createEffect(news, (received) => {
    if (isWaiting && received?.kind === kind) close();
  });
  return (request) => {
    isWaiting = true;
    request();
  };
};
