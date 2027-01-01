import type { HotelSession } from '@volt/session';
import type { Room } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { keepText } from './hotel-files/keep-loaded.ts';
import { readMessageTexts } from './hotel-files/message-texts.ts';

type FirstRoomTexts = ReadonlyMap<string, string>;

export const loadFirstRoomTexts = (
  room: Room,
  { announcements }: HotelSession,
  packedUrl: string,
): Accessor<FirstRoomTexts | undefined> => {
  const [texts, setTexts] = createSignal<FirstRoomTexts>();
  const load = keepText(`${packedUrl}/first-room-texts.txt`, (text) => (text ? readMessageTexts(text) : undefined));
  const showTexts = async (): Promise<FirstRoomTexts | undefined> => {
    const loaded = await load();
    if (loaded) setTexts(loaded);
    return loaded;
  };
  let { phase } = room.visit;
  let isModerationAnnounced = false;
  const enterRoom = async (): Promise<void> => {
    const loaded = await showTexts();
    if (!loaded || isModerationAnnounced) return;
    isModerationAnnounced = true;
    stop();
    const text = loaded.get('mod.chatdisclaimer');
    if (text) announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress: undefined });
  };
  const stop = room.subscribe(() => {
    if (room.visit.phase === phase) return;
    ({ phase } = room.visit);
    if (phase === 'inside') void enterRoom();
  });
  void showTexts();
  return texts;
};
