import { type Camera, findPrintId, type PhotoReply, readPhotoDetails } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import { DUCKETS } from './points-types.ts';

const readPhotoReply = (details: string): PhotoReply => {
  const { readText } = readPhotoDetails(details);
  const path = readText('url');
  const printId = findPrintId(path);
  return {
    requestId: readText('requestId'),
    shotId: readText('draftId'),
    print: printId ? { id: printId, path } : undefined,
  };
};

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
  posterBought: (camera) => camera.confirmPoster(),
  alertShown: (camera) => camera.refusePoster(),
  publishingAnswered: (camera, { isPublished, secondsToWait }) => camera.answerPublishing(isPublished, secondsToWait),
});
