import type { HotelWorld } from '@volt/session';
import { loadText } from './load-text.ts';

export const announceModeration = (
  { announcements, room }: Pick<HotelWorld, 'announcements' | 'room'>,
  packedUrl: string,
): void => {
  const show = async (): Promise<void> => {
    const text = await loadText(`${packedUrl}/chat-disclaimer.txt`);
    if (text) announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress: undefined });
  };
  const stop = room.subscribe(({ kind }) => {
    if (kind !== 'visit' || room.visit.phase !== 'inside') return;
    stop();
    void show();
  });
};
