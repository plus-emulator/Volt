import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigurePainter } from '../figure-controls.ts';
import { paintCanvas } from '../paint-canvas.ts';
import styles from './figure-preview.module.css';

const FIRST_DIRECTION = 4;
const DIRECTION_COUNT = 8;

interface FigurePreviewProps {
  readonly figure: string;
  readonly loadTurnedFigure: FigurePainter['loadTurnedFigure'];
}

const TurnedFigureImage = (props: FigurePreviewProps & { readonly direction: number }) => {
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

export const FigurePreview = (props: FigurePreviewProps) => {
  const [direction, setDirection] = createSignal(FIRST_DIRECTION);
  return (
    <div class={styles['preview']}>
      <Loading>
        <TurnedFigureImage {...props} direction={direction()} />
      </Loading>
      <button
        class={styles['turn']}
        type="button"
        title="Turn"
        onClick={() => setDirection((shown) => (shown + 1) % DIRECTION_COUNT)}
      >
        <ArtIcon name="figure-turn" title="↻" />
      </button>
    </div>
  );
};
