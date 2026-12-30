import type { Camera } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';

interface RoomPictureCapture {
  readonly isTaken: Accessor<boolean>;
  readonly isRefused: Accessor<boolean>;
  readonly take: () => void;
  readonly forgetRefusal: () => void;
}

export const followRoomPictureCapture = (camera: Camera, onSaved: () => void): RoomPictureCapture => {
  const [isTaken, setIsTaken] = createSignal(false);
  const [isRefused, setIsRefused] = createSignal(false);
  onCleanup(
    camera.subscribe((change) => {
      if (change.kind === 'roomPictureSaved') onSaved();
      if (change.kind !== 'refused') return;
      setIsTaken(false);
      setIsRefused(true);
    }),
  );
  return {
    isTaken,
    isRefused,
    take: () => setIsTaken(true),
    forgetRefusal: () => setIsRefused(false),
  };
};
