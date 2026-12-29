import type { Conversations, Player, Purse, Room, SoundCues } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

export interface SoundCuesWorld {
  readonly conversations: Conversations;
  readonly player: Player;
  readonly purse: Purse;
  readonly room: Room;
  readonly soundCues: SoundCues;
}

const DUCKETS = 0;
const NORMAL_SPEED = 1;

const giveHotelSound = ({ soundCues }: SoundCuesWorld, name: string): void =>
  soundCues.give({ kind: 'hotelSound', name });

const giveMessageSound = (world: SoundCuesWorld, friendId: number): void => {
  if (friendId !== world.conversations.openFriendId) giveHotelSound(world, 'messenger_message_received');
};

const SOUND_CUE_GIVERS: PacketAppliers<SoundCuesWorld> = {
  creditsCounted: (world, { credits }) => {
    if (credits !== world.purse.credits) giveHotelSound(world, 'credits');
  },
  pointsChanged: (world, { pointsType }) => {
    if (pointsType === DUCKETS) giveHotelSound(world, 'duckets');
  },
  privateMessageReceived: (world, { friendId, senderId }) => {
    if (senderId === friendId) giveMessageSound(world, friendId);
    else if (world.conversations.find(friendId).lines.length <= 1) giveHotelSound(world, 'messenger_new_thread');
  },
  invitationReceived: (world, { friendId }) => giveMessageSound(world, friendId),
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
};

export const giveSoundCue = <Kind extends keyof PacketByKind>(
  world: SoundCuesWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => SOUND_CUE_GIVERS[kind]?.(world, packet, performance.now());
