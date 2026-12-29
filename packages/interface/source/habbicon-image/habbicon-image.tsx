import type { HabbiconControls } from '../habbicon-controls.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import styles from './habbicon-image.module.css';

interface HabbiconImageProps {
  readonly habbiconId: number;
  readonly loadImage: HabbiconControls['loadImage'];
}

export const HabbiconImage = (props: HabbiconImageProps) => (
  <span class={styles['frame']}>
    <LoadedImage source={props.habbiconId} load={props.loadImage} />
  </span>
);
