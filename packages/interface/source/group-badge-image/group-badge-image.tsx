import { useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import styles from './group-badge-image.module.css';

interface GroupBadgeImageProps {
  readonly code: string;
}

export const GroupBadgeImage = (props: GroupBadgeImageProps) => {
  const { loadBadgeImage } = useContext(PainterProvider);
  return (
    <span class={styles['frame']}>
      <LoadedImage source={props.code} load={loadBadgeImage} />
    </span>
  );
};
