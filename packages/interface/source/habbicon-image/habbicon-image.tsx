import { useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import styles from './habbicon-image.module.css';

interface HabbiconImageProps {
  readonly habbiconId: number;
  readonly isPlain?: boolean;
}

export const HabbiconImage = (props: HabbiconImageProps) => {
  const { loadHabbiconImage } = useContext(PainterProvider);
  return (
    <span class={styles['frame']} data-plain={props.isPlain ? '' : undefined}>
      <LoadedImage source={props.habbiconId} load={(habbiconId) => loadHabbiconImage(habbiconId, props.isPlain)} />
    </span>
  );
};
