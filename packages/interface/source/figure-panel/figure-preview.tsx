import { createEffect, createSignal, onCleanup } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigurePainter, FigurePreview as OpenPreview } from '../figure-controls.ts';
import styles from './figure-preview.module.css';

const FIRST_DIRECTION = 4;
const DIRECTION_COUNT = 8;
const ZOOM = matchMedia('(width < 40rem)').matches ? 1 : 2;

interface FigurePreviewProps {
  readonly figure: string;
  readonly effectNumber: number;
  readonly painter: FigurePainter;
}

export const FigurePreview = (props: FigurePreviewProps) => {
  let preview: Promise<OpenPreview> | undefined;
  const [direction, setDirection] = createSignal(FIRST_DIRECTION);
  createEffect(
    () => ({ figure: props.figure, effectNumber: props.effectNumber, direction: direction() }),
    (previewed) => void preview?.then(({ show }) => show(previewed)),
  );
  onCleanup(() => void preview?.then(({ close }) => close()));
  return (
    <div class={styles['preview']}>
      <div
        ref={(stage) => {
          preview = props.painter.openPreview(stage, ZOOM);
        }}
        class={styles['figure']}
      />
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
