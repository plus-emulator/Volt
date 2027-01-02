import type { HotelTextTable } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Room } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { HotelTexts } from './hotel-files/hotel-texts.ts';

export const loadFirstRoomTexts = (
  room: Room,
  { announcements }: HotelSession,
  { loadFirstRoomTexts: load }: HotelTexts,
): Accessor<HotelTextTable | undefined> => {
  const [texts, setTexts] = createSignal<HotelTextTable>();
  const showTexts = async (): Promise<HotelTextTable | undefined> => {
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
