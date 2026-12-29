import type { Avatar } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { paintCanvas } from '../paint-canvas.ts';
import type { RoomView } from '../room-view.ts';
import styles from './figure-image.module.css';

interface FigureImageProps {
  readonly avatar: Pick<Avatar, 'figure' | 'kind'>;
  readonly loadFigureImage: RoomView['loadFigureImage'];
}

export const FigureImage = (props: FigureImageProps) => {
  const figure = createMemo(() => props.avatar.figure);
  const kind = createMemo(() => props.avatar.kind);
  const image = createMemo(() => props.loadFigureImage({ figure: figure(), kind: kind() }));
  return (
    <span class={styles['frame']}>
      <Show when={image()} keyed>
        {(shown) => <canvas ref={(canvas) => paintCanvas(canvas, shown)} />}
      </Show>
    </span>
  );
};
