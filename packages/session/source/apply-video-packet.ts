import type { VideoScreen } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyVideoPacket = createApplier<VideoScreen>({
  videoStarted: (screen, { endSeconds, furnitureId, startSeconds, videoId }) =>
    screen.run(furnitureId, { id: videoId, startSeconds, endSeconds }),
  videosListed: (screen, { furnitureId, videos }) => screen.listVideos(furnitureId, videos),
});
