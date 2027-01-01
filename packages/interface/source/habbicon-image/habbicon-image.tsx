import { useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import styles from './habbicon-image.module.css';

interface HabbiconImageProps {
  readonly habbiconId: number;
  readonly isFacingRight?: boolean;
}

export const HabbiconImage = (props: HabbiconImageProps) => {
  const { loadHabbiconImage, loadRightFacingHabbicon } = useContext(PainterProvider);
  return (
    <span class={styles['frame']}>
      <LoadedImage
        source={props.habbiconId}
        load={(habbiconId) => (props.isFacingRight ? loadRightFacingHabbicon : loadHabbiconImage)(habbiconId)}
      />
    </span>
  );
};
