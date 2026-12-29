import type { WiredRoom } from '@volt/world';
import { applyCinematicPacket } from './apply-cinematic-packet.ts';
import { applyClicksPacket } from './apply-clicks-packet.ts';
import { applyDisguisesPacket } from './apply-disguises-packet.ts';
import { applyLabelsPacket } from './apply-labels-packet.ts';
import { applyLinksPacket } from './apply-links-packet.ts';
import { applyPicturesPacket } from './apply-pictures-packet.ts';
import { applyRankingsPacket } from './apply-rankings-packet.ts';
import { applyRemovalPacket } from './apply-removal-packet.ts';
import { applyScreensPacket } from './apply-screens-packet.ts';
import type { PacketByKind } from './packet-appliers.ts';

export const applyWiredRoomPacket = <Kind extends keyof PacketByKind>(
  wiredRoom: WiredRoom,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => {
  applyCinematicPacket(wiredRoom.cinematic, kind, packet);
  applyClicksPacket(wiredRoom.clicks, kind, packet);
  applyDisguisesPacket(wiredRoom.disguises, kind, packet);
  applyLabelsPacket(wiredRoom.labels, kind, packet);
  applyLinksPacket(wiredRoom.links, kind, packet);
  applyPicturesPacket(wiredRoom.pictures, kind, packet);
  applyRankingsPacket(wiredRoom.rankings, kind, packet);
  applyRemovalPacket(wiredRoom.removal, kind, packet);
  applyScreensPacket(wiredRoom.screens, kind, packet);
};
