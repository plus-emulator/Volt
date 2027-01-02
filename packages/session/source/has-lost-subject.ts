import type { IncomingPacket } from '@volt/protocol';
import { applyBreedingPacket } from './apply-breeding-packet.ts';
import { applyCinematicPacket } from './apply-cinematic-packet.ts';
import { applyCompetitionPacket } from './apply-competition-packet.ts';
import { applyContentsPacket } from './apply-contents-packet.ts';
import { applyLinksPacket } from './apply-links-packet.ts';
import { applyResolutionsPacket } from './apply-resolutions-packet.ts';
import { applyRoomPollsPacket } from './apply-room-polls-packet.ts';
import { applyWiredChestsPacket } from './apply-wired-chests-packet.ts';
import { applyWiredMenuPacket } from './apply-wired-menu-packet.ts';
import { applyWiredPacket } from './apply-wired-packet.ts';
import { ContentsCommands } from './contents-commands.ts';
import { RentalCommands } from './rental-commands.ts';
import { WiredChestCommands } from './wired-chest-commands.ts';
import { WiredCommands } from './wired-commands.ts';
import { WiredTradeCommands } from './wired-trade-commands.ts';

export type RoomLoss = { readonly kind: 'room' } | { readonly kind: 'furniture'; readonly id: number };

const ROOM_APPLIERS = [
  applyBreedingPacket,
  applyCinematicPacket,
  applyCompetitionPacket,
  applyContentsPacket,
  applyLinksPacket,
  applyResolutionsPacket,
  applyRoomPollsPacket,
  applyWiredPacket,
  applyWiredChestsPacket,
  applyWiredMenuPacket,
  ContentsCommands.follow,
  RentalCommands.follow,
  WiredChestCommands.follow,
  WiredCommands.follow,
  WiredTradeCommands.follow,
];

const isAboutRoom = ({ kind }: IncomingPacket): boolean => ROOM_APPLIERS.some(({ canApply }) => canApply(kind));

const findFurnitureId = (packet: IncomingPacket): number | undefined => {
  if ('box' in packet) return packet.box.furnitureId;
  if ('contract' in packet) return packet.contract.furnitureId;
  return 'furnitureId' in packet ? Number(packet.furnitureId) : undefined;
};

export const hasLostSubject = (packet: IncomingPacket, losses: readonly RoomLoss[]): boolean => {
  const furnitureId = findFurnitureId(packet);
  return isAboutRoom(packet) && losses.some((loss) => loss.kind === 'room' || loss.id === furnitureId);
};
