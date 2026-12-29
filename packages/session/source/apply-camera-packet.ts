import type { Camera } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import { readPhotoReply } from './read-photo-reply.ts';

const DUCKETS = 0;

export const applyCameraPacket = createApplier<Camera>({
  cameraPriced: (camera, { posterCredits, posterPoints, publishingPoints }) =>
    camera.describePrices({
      poster: { credits: posterCredits, points: posterPoints, pointsType: DUCKETS },
      publishing: { credits: 0, points: publishingPoints, pointsType: DUCKETS },
    }),
  roomFlagsChanged: (camera, { isCameraBlocked }) => camera.block(isCameraBlocked),
  cameraReplied: (camera, { details }) => camera.receive(readPhotoReply(details)),
  roomPictureAnswered: (camera, { isLimitReached, isSaved }) => {
    if (isSaved) camera.saveRoomPicture();
    else camera.refuse(isLimitReached);
  },
  posterBought: (camera) => camera.announce({ kind: 'posterBought' }),
  alertShown: (camera) => camera.announce({ kind: 'posterRefused' }),
  publishingAnswered: (camera, { isPublished, secondsToWait }) =>
    camera.announce(isPublished ? { kind: 'published' } : { kind: 'publishingRefused', secondsToWait }),
});
