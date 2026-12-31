import type { ChestNews, OpenChest } from '@volt/world';
import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

export const isSaved = (news: ChestNews, chest: OpenChest, form: 'settings' | 'notices'): boolean =>
  news.kind === 'settingsSaved' && news.furnitureId === chest.furnitureId && news.isNoticeForm === (form === 'notices');

export const closeOnNews = (
  { chests }: WiredChestControls,
  isAnswer: (news: ChestNews) => boolean,
  close: () => void,
): ((request: () => void) => void) => {
  const news = followSource(chests, ({ content }) => content.news);
  let isWaiting = false;
  createEffect(news, (received) => {
    if (isWaiting && received && isAnswer(received)) close();
  });
  return (request) => {
    isWaiting = true;
    request();
  };
};
