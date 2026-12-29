import type { Camera, PhotoRequest } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';

const WAITING_NOTICES: Readonly<Record<PhotoRequest, string>> = {
  shot: 'The hotel is taking your photo…',
  print: 'The hotel is finishing your photo…',
  roomPicture: 'The hotel is saving the picture…',
};
const REFUSAL_NOTICES: Readonly<Record<PhotoRequest, string>> = {
  shot: 'The hotel did not take this photo. Wait a few seconds before you try again. There is also a limit for each day.',
  print: 'The hotel did not finish this photo. Wait a few seconds before you try again.',
  roomPicture: 'The hotel did not save this picture.',
};
const LIMIT_NOTICE = 'You took too many pictures. Wait a moment before the next one.';

export const followCameraNotice = (camera: Camera): Accessor<string> => {
  const describeWait = (): string => (camera.awaitedRequest ? WAITING_NOTICES[camera.awaitedRequest] : '');
  const [notice, setNotice] = createSignal(describeWait());
  onCleanup(
    camera.subscribe((change) => {
      if (change.kind === 'refused') setNotice(change.isLimitReached ? LIMIT_NOTICE : REFUSAL_NOTICES[change.request]);
      else if (change.kind === 'roomPictureSaved') setNotice('Saved. This is how the room looks in the list of rooms.');
      else setNotice(describeWait());
    }),
  );
  return notice;
};
