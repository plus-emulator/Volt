import { type Camera, findPrintId, type PhotoReply, readPhotoDetails } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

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

export const applyCameraReplyPacket = createPanelApplier<Camera>({
  cameraReplied: (camera, { details }) => camera.receive(readPhotoReply(details)),
  roomPictureAnswered: (camera, { isLimitReached, isSaved }) => {
    if (isSaved) camera.saveRoomPicture();
    else camera.refuse(isLimitReached);
  },
  posterBought: (camera) => camera.confirmPoster(),
  publishingAnswered: (camera, { isPublished, secondsToWait }) => camera.answerPublishing(isPublished, secondsToWait),
});
