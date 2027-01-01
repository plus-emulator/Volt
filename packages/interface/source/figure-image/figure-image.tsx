import type { Avatar } from '@volt/world';
import { createMemo, useContext } from 'solid-js';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { type Painters, PainterProvider } from '../painters.ts';
import styles from './figure-image.module.css';

interface FigureImageProps {
  readonly avatar: Pick<Avatar, 'figure' | 'kind'>;
  readonly petPosture?: string | undefined;
  readonly loadFigureImage?: Painters['loadFigureImage'] | undefined;
}

export const FigureImage = (props: FigureImageProps) => {
  const painters = useContext(PainterProvider);
  const figure = createMemo(() => props.avatar.figure);
  const kind = createMemo(() => props.avatar.kind);
  const petPosture = createMemo(() => props.petPosture);
  const image = createMemo(() =>
    (props.loadFigureImage ?? painters.loadFigureImage)({ figure: figure(), kind: kind(), petPosture: petPosture() }),
  );
  return (
    <span class={styles['frame']}>
      <PaintedImage image={image()} />
    </span>
  );
};
