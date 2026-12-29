import { findRoomPicturePath } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import styles from './room-picture.module.css';

interface RoomPictureProps {
  readonly roomId: number;
  readonly url?: string | undefined;
  readonly savedAt?: number;
}

export const RoomPicture = (props: RoomPictureProps) => {
  const [missingPath, setMissingPath] = createSignal('');
  const path = () => props.url ?? `${findRoomPicturePath(props.roomId)}${props.savedAt ? `?${props.savedAt}` : ''}`;
  return (
    <Show when={path() !== missingPath()}>
      <img class={styles['picture']} src={path()} alt="" loading="lazy" onError={() => setMissingPath(path())} />
    </Show>
  );
};
