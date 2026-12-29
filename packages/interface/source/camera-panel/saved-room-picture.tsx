import type { Camera } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import { RoomPicture } from '../room-picture/room-picture.tsx';

interface SavedRoomPictureProps {
  readonly camera: Camera;
  readonly roomId: number;
}

export const SavedRoomPicture = (props: SavedRoomPictureProps) => {
  const [savedAt, setSavedAt] = createSignal(0);
  onCleanup(
    props.camera.subscribe(({ kind }) => {
      if (kind === 'roomPictureSaved') setSavedAt(Date.now());
    }),
  );
  return <RoomPicture roomId={props.roomId} savedAt={savedAt()} />;
};
