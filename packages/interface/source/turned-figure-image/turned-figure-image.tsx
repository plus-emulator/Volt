import { createMemo, Show } from 'solid-js';
import { paintCanvas } from '../paint-canvas.ts';
import type { Painters } from '../painters.ts';
import styles from './turned-figure-image.module.css';

interface TurnedFigureImageProps {
  readonly figure: string;
  readonly direction: number;
  readonly loadTurnedFigure: Painters['loadTurnedFigure'];
}

export const TurnedFigureImage = (props: TurnedFigureImageProps) => {
  const turnedFigure = createMemo(() => props.loadTurnedFigure(props.figure, props.direction));
  return (
    <Show when={turnedFigure()} keyed>
      {({ picture, x, y }) => (
        <canvas
          ref={(canvas) => paintCanvas(canvas, picture)}
          class={styles['figure']}
          style={{ '--x': x, '--y': y, '--width': picture.width }}
        />
      )}
    </Show>
  );
};
