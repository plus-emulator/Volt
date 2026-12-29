import type { Camera } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readPhotoReply } from './read-photo-reply.ts';

const DUCKETS = 0;

const CAMERA_PACKET_APPLIERS: PacketAppliers<Camera> = {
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
};

export const applyCameraPacket = <Kind extends keyof PacketByKind>(
  camera: Camera,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CAMERA_PACKET_APPLIERS[kind]?.(camera, packet, performance.now());
