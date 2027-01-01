import { findRoomPicturePath } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import styles from './room-picture.module.css';

interface RoomPictureProps {
  readonly roomId: number;
  readonly picturePath?: string | undefined;
  readonly locatePicture?: (path: string) => string;
}

export const RoomPicture = (props: RoomPictureProps) => {
  const [missingPath, setMissingPath] = createSignal('');
  const chosenUrl = () => props.picturePath && props.locatePicture?.(props.picturePath);
  const path = () => chosenUrl() || findRoomPicturePath(props.roomId);
  return (
    <Show when={path() !== missingPath()}>
      <img
        class={styles['picture']}
        src={path()}
        alt=""
        loading="lazy"
        data-chosen={chosenUrl() ? '' : undefined}
        onError={() => setMissingPath(path())}
      />
    </Show>
  );
};
