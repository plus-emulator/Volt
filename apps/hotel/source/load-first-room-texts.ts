import type { HotelWorld } from '@volt/session';
import { type Accessor, createSignal } from 'solid-js';
import { loadMessageTexts } from './message-texts.ts';

type FirstRoomTexts = ReadonlyMap<string, string>;

export const loadFirstRoomTexts = (
  { announcements, room }: Pick<HotelWorld, 'announcements' | 'room'>,
  packedUrl: string,
): Accessor<FirstRoomTexts | undefined> => {
  const [texts, setTexts] = createSignal<FirstRoomTexts>();
  const loading = loadMessageTexts(`${packedUrl}/first-room-texts.txt`);
  const announceModeration = async (): Promise<void> => {
    const text = (await loading).get('mod.chatdisclaimer');
    if (text) announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress: undefined });
  };
  const stop = room.subscribe(() => {
    if (room.visit.phase !== 'inside') return;
    stop();
    void announceModeration();
  });
  void loading.then(setTexts);
  return texts;
};
