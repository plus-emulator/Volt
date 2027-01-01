import type { Conversations, Player, Purse, Room, SoundCues } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import { DUCKETS } from './points-types.ts';

export interface SoundCuesWorld {
  readonly conversations: Conversations;
  readonly player: Player;
  readonly purse: Purse;
  readonly room: Room;
  readonly soundCues: SoundCues;
}

const NORMAL_SPEED = 1;

const giveHotelSound = ({ soundCues }: SoundCuesWorld, name: string): void =>
  soundCues.give({ kind: 'hotelSound', name });

export const giveSoundCue = createApplier<SoundCuesWorld>({
  creditsCounted: (world, { credits }) => {
    if (credits !== world.purse.credits) giveHotelSound(world, 'credits');
  },
  pointsChanged: (world, { pointsType }) => {
    if (pointsType === DUCKETS) giveHotelSound(world, 'duckets');
  },
  privateMessageReceived: (world, { friendId, senderId }) => {
    const isOwn = senderId !== friendId;
    if (isOwn && world.conversations.find(friendId).lines.length <= 1) giveHotelSound(world, 'messenger_new_thread');
  },
  playerRespected: (world, { accountId }) => {
    if (accountId === world.player.details?.id) giveHotelSound(world, 'sound_respect_received');
  },
  noticeShown: (world, { details }) => {
    const soundName = details.find(({ name }) => name === 'sound')?.text;
    if (soundName) giveHotelSound(world, soundName);
  },
  wiredSamplePlayed: ({ room, soundCues }, { roomId, sampleId }) => {
    if (roomId === room.visit.roomId) {
      soundCues.give({ kind: 'sample', channel: 'wired', sampleId, speed: NORMAL_SPEED });
    }
  },
});
