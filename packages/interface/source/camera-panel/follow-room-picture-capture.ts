import type { Camera } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';

interface RoomPictureCapture {
  readonly isTaken: Accessor<boolean>;
  readonly isRefused: Accessor<boolean>;
  readonly isLimitReached: Accessor<boolean>;
  readonly take: () => void;
  readonly forgetRefusal: () => void;
}

export const followRoomPictureCapture = (camera: Camera, onSaved: () => void): RoomPictureCapture => {
  const [isTaken, setIsTaken] = createSignal(false);
  const [isRefused, setIsRefused] = createSignal(false);
  const [isLimitReached, setIsLimitReached] = createSignal(false);
  onCleanup(
    camera.subscribe((change) => {
      if (change.kind === 'roomPictureSaved') onSaved();
      if (change.kind !== 'refused') return;
      setIsTaken(false);
      setIsLimitReached(change.isLimitReached);
      setIsRefused(true);
    }),
  );
  return {
    isTaken,
    isRefused,
    isLimitReached,
    take: () => setIsTaken(true),
    forgetRefusal: () => setIsRefused(false),
  };
};
