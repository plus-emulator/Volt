import { findPlayerAvatar, type ReportSubject } from '@volt/world';
import type { Accessor } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';

type Presence = 'online' | 'offline' | 'unknown';

export const followPresence = (
  subject: ReportSubject,
  { friends, room }: Pick<PeopleControls, 'friends' | 'room'>,
): Accessor<Presence> => {
  if (subject.kind === 'room' || subject.kind === 'forum') return () => 'online';
  const isInRoom = followSource(room, ({ avatars }) => findPlayerAvatar(avatars, subject.accountId) !== undefined);
  const friend = followSource(friends.friends, ({ friendsById }) => friendsById.get(subject.accountId));
  return () => {
    if (isInRoom() || friend()?.isOnline) return 'online';
    return friend() ? 'offline' : 'unknown';
  };
};
