import { createSignal, Loading } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigurePainter } from '../figure-controls.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';
import styles from './figure-preview.module.css';

const FIRST_DIRECTION = 4;
const DIRECTION_COUNT = 8;

interface FigurePreviewProps {
  readonly figure: string;
  readonly effectNumber: number;
  readonly painter: FigurePainter;
}

export const FigurePreview = (props: FigurePreviewProps) => {
  const loadPreview: FigurePainter['loadTurnedFigure'] = (figure, direction) =>
    props.effectNumber > 0
      ? props.painter.loadEffectWearer(figure, direction, props.effectNumber)
      : props.painter.loadTurnedFigure(figure, direction);
  const [direction, setDirection] = createSignal(FIRST_DIRECTION);
  return (
    <div class={styles['preview']}>
      <div class={styles['figure']}>
        <Loading>
          <TurnedFigureImage figure={props.figure} direction={direction()} loadTurnedFigure={loadPreview} />
        </Loading>
      </div>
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
