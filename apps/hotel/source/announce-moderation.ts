import type { HotelWorld } from '@volt/session';

export const announceModeration = ({ announcements, room }: Pick<HotelWorld, 'announcements' | 'room'>): void => {
  const stop = room.subscribe(({ kind }) => {
    if (kind !== 'visit' || room.visit.phase !== 'inside') return;
    stop();
    announcements.add({
      kind: 'notice',
      text: 'The hotel may read what you say in rooms to keep players safe.',
      imageUrl: undefined,
      onPress: undefined,
    });
  });
};
