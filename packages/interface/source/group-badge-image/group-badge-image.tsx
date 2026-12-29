import type { GroupControls } from '../group-controls.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import styles from './group-badge-image.module.css';

interface GroupBadgeImageProps {
  readonly code: string;
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
}

export const GroupBadgeImage = (props: GroupBadgeImageProps) => (
  <span class={styles['frame']}>
    <LoadedImage source={props.code} load={props.loadBadgeImage} />
  </span>
);
