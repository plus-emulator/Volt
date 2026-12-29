import type { VideoScreen } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const VIDEO_PACKET_APPLIERS: PacketAppliers<VideoScreen> = {
  videoStarted: (screen, { endSeconds, furnitureId, startSeconds, videoId }) =>
    screen.run(furnitureId, { id: videoId, startSeconds, endSeconds }),
  videosListed: (screen, { furnitureId, videos }) => screen.listVideos(furnitureId, videos),
};

export const applyVideoPacket = <Kind extends keyof PacketByKind>(
  screen: VideoScreen,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => VIDEO_PACKET_APPLIERS[kind]?.(screen, packet, performance.now());
