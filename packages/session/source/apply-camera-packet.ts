import type { Camera } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import { DUCKETS } from './points-types.ts';

export const applyCameraPacket = createApplier<Camera>({
  cameraPriced: (camera, { posterCredits, posterPoints, publishingPoints }) =>
    camera.describePrices({
      poster: { credits: posterCredits, points: posterPoints, pointsType: DUCKETS },
      publishing: { credits: 0, points: publishingPoints, pointsType: DUCKETS },
    }),
  roomFlagsChanged: (camera, { isCameraBlocked }) => camera.block(isCameraBlocked),
  alertShown: (camera) => camera.refusePoster(),
});
