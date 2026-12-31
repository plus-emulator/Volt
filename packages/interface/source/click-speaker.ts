import type { PastSpeech, Room } from '@volt/world';

export interface SpeakerClicks {
  readonly clickAvatar: (roomIndex: number) => void;
  readonly room: Room;
}

export const clickSpeaker = (
  { clickAvatar, room }: SpeakerClicks,
  { accountId, kind, roomIndex }: PastSpeech['speaker'],
): void => {
  const avatar = room.avatars.get(roomIndex);
  if (avatar?.kind === kind && avatar.accountId === accountId) clickAvatar(roomIndex);
};
