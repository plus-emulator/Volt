import type { ShownPicture } from '@volt/world';
import { readFilledPart } from './picture-look.ts';
import { findBarShape, measureBar } from './picture-shapes.ts';
import styles from './variable-pictures.module.css';

interface PictureBarProps {
  readonly shown: ShownPicture;
  readonly shape: number;
}

export const PictureBar = (props: PictureBarProps) => {
  const shape = () => findBarShape(props.shape);
  return (
    <div
      class={[styles['bar'], styles[shape().name]]}
      style={{ '--bar-length': measureBar(shape(), props.shown.picture), '--filled': readFilledPart(props.shown) }}
    >
      <div class={styles['fill']} />
    </div>
  );
};
